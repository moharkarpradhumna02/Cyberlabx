package com.cyberlabx.companion.service

import android.content.Context
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.Environment
import android.os.StatFs
import android.provider.CallLog
import android.provider.ContactsContract
import android.provider.OpenableColumns
import com.cyberlabx.companion.model.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import com.google.gson.Gson
import java.io.InputStream
import java.security.MessageDigest
import java.util.Date
import java.util.concurrent.TimeUnit

/**
 * DataSharingService
 * Production-ready Android service querying actual Android System Providers:
 * - ContactsContract (Contacts & Multiple Phone Numbers)
 * - CallLog.Calls (Call history with timestamps and durations)
 * - Storage Access Framework (SAF ContentResolver streams with SHA-256 integrity)
 * - BatteryManager & StatFs (Hardware telemetry)
 */
object DataSharingService {

    private val client = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .build()

    private val gson = Gson()

    // Default backend URL; in development over ADB run: 'adb reverse tcp:3001 tcp:3001'
    var backendBaseUrl = "http://127.0.0.1:3001/api/mobile"

    /**
     * Reads actual real hardware telemetry from the Android device.
     */
    fun getRealDeviceMetadata(context: Context): DeviceMetadata {
        val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val batteryPct = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        val isCharging = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val status = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_STATUS)
            status == BatteryManager.BATTERY_STATUS_CHARGING || status == BatteryManager.BATTERY_STATUS_FULL
        } else false

        val stat = StatFs(Environment.getDataDirectory().path)
        val totalBytes = stat.blockSizeLong * stat.blockCountLong
        val freeBytes = stat.blockSizeLong * stat.availableBlocksLong

        return DeviceMetadata(
            manufacturer = Build.MANUFACTURER,
            model = Build.MODEL,
            androidVersion = "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})",
            apiLevel = Build.VERSION.SDK_INT,
            batteryLevel = batteryPct,
            isCharging = isCharging,
            totalStorageGb = String.format("%.1f", totalBytes / (1024.0 * 1024.0 * 1024.0)).toDouble(),
            freeStorageGb = String.format("%.1f", freeBytes / (1024.0 * 1024.0 * 1024.0)).toDouble(),
            securityPatch = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) Build.VERSION.SECURITY_PATCH else "N/A"
        )
    }

    /**
     * Reads real contacts from Android's Contacts Provider.
     * Deduplicates contacts by Raw Contact ID and groups multiple phone numbers.
     */
    fun readRealContacts(context: Context): List<ApprovedContact> {
        val contactsMap = mutableMapOf<String, ApprovedContact>()

        val projection = arrayOf(
            ContactsContract.CommonDataKinds.Phone.CONTACT_ID,
            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
            ContactsContract.CommonDataKinds.Phone.NUMBER,
            ContactsContract.CommonDataKinds.Phone.TYPE
        )

        try {
            val cursor = context.contentResolver.query(
                ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                projection,
                null, null,
                "${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} ASC"
            )

            cursor?.use {
                val idIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.CONTACT_ID)
                val nameIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
                val numIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER)
                val typeIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.TYPE)

                while (it.moveToNext()) {
                    val contactId = it.getString(idIdx) ?: continue
                    val name = it.getString(nameIdx) ?: "Unnamed Contact"
                    val number = it.getString(numIdx) ?: ""
                    val typeCode = it.getInt(typeIdx)

                    val typeLabel = when (typeCode) {
                        ContactsContract.CommonDataKinds.Phone.TYPE_HOME -> "Home"
                        ContactsContract.CommonDataKinds.Phone.TYPE_MOBILE -> "Mobile"
                        ContactsContract.CommonDataKinds.Phone.TYPE_WORK -> "Work"
                        else -> "Other"
                    }

                    if (contactsMap.containsKey(contactId)) {
                        val existing = contactsMap[contactId]!!
                        if (!existing.multipleNumbers.contains(number)) {
                            existing.multipleNumbers.add(number)
                        }
                    } else {
                        contactsMap[contactId] = ApprovedContact(
                            rawContactId = contactId,
                            contactName = name,
                            phoneNumber = number,
                            multipleNumbers = mutableListOf(number),
                            contactType = typeLabel,
                            isVerifiedWhatsapp = false
                        )
                    }
                }
            }
        } catch (e: SecurityException) {
            e.printStackTrace()
        }

        return contactsMap.values.toList()
    }

    /**
     * Reads real call history from Android's Call Log Provider.
     * Requires user authorization of Manifest.permission.READ_CALL_LOG.
     */
    fun readRealCallLogs(context: Context): List<ApprovedCallRecord> {
        val callList = mutableListOf<ApprovedCallRecord>()

        val projection = arrayOf(
            CallLog.Calls._ID,
            CallLog.Calls.CACHED_NAME,
            CallLog.Calls.NUMBER,
            CallLog.Calls.TYPE,
            CallLog.Calls.DATE,
            CallLog.Calls.DURATION
        )

        try {
            val cursor = context.contentResolver.query(
                CallLog.Calls.CONTENT_URI,
                projection,
                null, null,
                "${CallLog.Calls.DATE} DESC"
            )

            cursor?.use {
                val idIdx = it.getColumnIndex(CallLog.Calls._ID)
                val nameIdx = it.getColumnIndex(CallLog.Calls.CACHED_NAME)
                val numIdx = it.getColumnIndex(CallLog.Calls.NUMBER)
                val typeIdx = it.getColumnIndex(CallLog.Calls.TYPE)
                val dateIdx = it.getColumnIndex(CallLog.Calls.DATE)
                val durIdx = it.getColumnIndex(CallLog.Calls.DURATION)

                while (it.moveToNext()) {
                    val rawId = it.getString(idIdx) ?: ""
                    val name = it.getString(nameIdx)
                    val number = it.getString(numIdx) ?: ""
                    val typeInt = it.getInt(typeIdx)
                    val dateEpoch = it.getLong(dateIdx)
                    val duration = it.getInt(durIdx)

                    val type = when (typeInt) {
                        CallLog.Calls.INCOMING_TYPE -> "incoming"
                        CallLog.Calls.OUTGOING_TYPE -> "outgoing"
                        CallLog.Calls.MISSED_TYPE -> "missed"
                        CallLog.Calls.REJECTED_TYPE -> "rejected"
                        else -> "incoming"
                    }

                    callList.add(
                        ApprovedCallRecord(
                            rawCallId = rawId,
                            contactName = name,
                            phoneNumber = number,
                            callType = type,
                            callDate = Date(dateEpoch).toString(),
                            callTimestampEpoch = dateEpoch,
                            durationSeconds = duration
                        )
                    )
                }
            }
        } catch (e: SecurityException) {
            e.printStackTrace()
        }

        return callList
    }

    /**
     * Streams real file metadata and calculates actual SHA-256 hash using ContentResolver.
     */
    fun readFileUriMetadata(context: Context, uri: Uri): SharedFileItem? {
        val resolver = context.contentResolver
        var name = "unknown_file"
        var size: Long = 0

        resolver.query(uri, null, null, null, null)?.use { cursor ->
            val nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            val sizeIndex = cursor.getColumnIndex(OpenableColumns.SIZE)
            if (cursor.moveToFirst()) {
                name = cursor.getString(nameIndex) ?: name
                size = cursor.getLong(sizeIndex)
            }
        }

        val mimeType = resolver.getType(uri) ?: "application/octet-stream"

        // Compute real SHA-256
        var sha256 = ""
        try {
            val md = MessageDigest.getInstance("SHA-256")
            val buffer = ByteArray(8192)
            resolver.openInputStream(uri)?.use { stream ->
                var read: Int
                while (stream.read(buffer).also { read = it } != -1) {
                    md.update(buffer, 0, read)
                }
            }
            sha256 = md.digest().joinToString("") { "%02x".format(it) }
        } catch (e: Exception) {
            e.printStackTrace()
        }

        return SharedFileItem(
            fileName = name,
            fileType = mimeType,
            fileSizeBytes = size,
            sha256Hash = sha256,
            storageUri = uri.toString()
        )
    }

    /**
     * Submits the real synchronized dataset to CYBERLAB X backend.
     */
    fun submitRealDataSync(
        context: Context,
        permissions: PermissionState,
        selectedFiles: List<SharedFileItem> = emptyList(),
        onSuccess: (String) -> Unit,
        onError: (String) -> Unit
    ) {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val realContacts = if (permissions.shareContacts) readRealContacts(context) else emptyList()
                val realCalls = if (permissions.shareCallHistory) readRealCallLogs(context) else emptyList()
                val realMetadata = getRealDeviceMetadata(context)

                val payload = mapOf(
                    "permissions" to permissions,
                    "contacts" to realContacts,
                    "calls" to realCalls,
                    "files" to selectedFiles,
                    "deviceMetadata" to realMetadata,
                    "isRealHardwareSync" to true,
                    "timestamp" to System.currentTimeMillis()
                )

                val body = gson.toJson(payload).toRequestBody("application/json".toMediaType())
                val req = Request.Builder()
                    .url("$backendBaseUrl/companion/sync")
                    .post(body)
                    .build()

                val res = client.newCall(req).execute()
                val resString = res.body?.string() ?: "{}"

                withContext(Dispatchers.Main) {
                    if (res.isSuccessful) {
                        onSuccess(resString)
                    } else {
                        onError("Server returned status ${res.code}: $resString")
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    onError(e.message ?: "Failed to transmit data to CYBERLAB X")
                }
            }
        }
    }
}
