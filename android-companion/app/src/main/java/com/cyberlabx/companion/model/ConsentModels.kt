package com.cyberlabx.companion.model

import com.google.gson.annotations.SerializedName

data class DeviceMetadata(
    val manufacturer: String,
    val model: String,
    val androidVersion: String,
    val apiLevel: Int,
    val batteryLevel: Int,
    val isCharging: Boolean,
    val totalStorageGb: Double,
    val freeStorageGb: Double,
    val securityPatch: String
)

data class PermissionState(
    @SerializedName("share_device_info") var shareDeviceInfo: Boolean = true,
    @SerializedName("share_contacts") var shareContacts: Boolean = false,
    @SerializedName("share_phone_numbers") var sharePhoneNumbers: Boolean = false,
    @SerializedName("share_call_history") var shareCallHistory: Boolean = false,
    @SerializedName("share_files") var shareFiles: Boolean = false,
    @SerializedName("share_photos") var sharePhotos: Boolean = false
)

data class ApprovedContact(
    val rawContactId: String = "",
    val contactName: String,
    val phoneNumber: String,
    val multipleNumbers: MutableList<String> = mutableListOf(),
    val email: String? = null,
    val contactType: String,
    val isVerifiedWhatsapp: Boolean = false
)

data class ApprovedCallRecord(
    val rawCallId: String = "",
    val contactName: String?,
    val phoneNumber: String,
    val callType: String, // incoming, outgoing, missed, rejected
    val callDate: String,
    val callTimestampEpoch: Long = 0,
    val durationSeconds: Int
)

data class SharedFileItem(
    val fileName: String,
    val fileType: String,
    val fileSizeBytes: Long,
    val sha256Hash: String? = null,
    val storageUri: String? = null
)
