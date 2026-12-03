package com.cyberlabx.companion

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.widget.Button
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.cyberlabx.companion.model.PermissionState
import com.cyberlabx.companion.service.DataSharingService

/**
 * ConsentActivity
 * Implements Section 3 "PHONE CONSENT NOTIFICATION":
 * - Title: CYBERLAB X DATA SHARING REQUEST
 * - Explains requested categories
 * - Individual toggle switches
 * - APPROVE SELECTED DATA / DENY REQUEST / REVOKE ACCESS
 */
class ConsentActivity : AppCompatActivity() {

    private val permissions = PermissionState()

    private val requestContactPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (!isGranted) {
            findViewById<Switch>(R.id.switchContacts).isChecked = false
            permissions.shareContacts = false
            Toast.makeText(this, "Contacts permission denied by user", Toast.LENGTH_SHORT).show()
        }
    }

    private val requestCallLogPermission = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (!isGranted) {
            findViewById<Switch>(R.id.switchCalls).isChecked = false
            permissions.shareCallHistory = false
            Toast.makeText(this, "Call Log permission denied by user", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_consent)

        val switchDeviceInfo = findViewById<Switch>(R.id.switchDeviceInfo)
        val switchContacts = findViewById<Switch>(R.id.switchContacts)
        val switchPhoneNumbers = findViewById<Switch>(R.id.switchPhoneNumbers)
        val switchCalls = findViewById<Switch>(R.id.switchCalls)
        val switchFiles = findViewById<Switch>(R.id.switchFiles)
        val switchPhotos = findViewById<Switch>(R.id.switchPhotos)

        val btnApprove = findViewById<Button>(R.id.btnApproveSelected)
        val btnDeny = findViewById<Button>(R.id.btnDenyRequest)
        val btnRevoke = findViewById<Button>(R.id.btnRevokeAccess)

        // Granular switch interactions
        switchDeviceInfo.setOnCheckedChangeListener { _, isChecked ->
            permissions.shareDeviceInfo = isChecked
        }

        switchContacts.setOnCheckedChangeListener { _, isChecked ->
            permissions.shareContacts = isChecked
            if (isChecked && ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) {
                requestContactPermission.launch(Manifest.permission.READ_CONTACTS)
            }
        }

        switchPhoneNumbers.setOnCheckedChangeListener { _, isChecked ->
            permissions.sharePhoneNumbers = isChecked
        }

        switchCalls.setOnCheckedChangeListener { _, isChecked ->
            permissions.shareCallHistory = isChecked
            if (isChecked && ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CALL_LOG) != PackageManager.PERMISSION_GRANTED) {
                requestCallLogPermission.launch(Manifest.permission.READ_CALL_LOG)
            }
        }

        switchFiles.setOnCheckedChangeListener { _, isChecked ->
            permissions.shareFiles = isChecked
        }

        switchPhotos.setOnCheckedChangeListener { _, isChecked ->
            permissions.sharePhotos = isChecked
        }

        // Actions
        btnApprove.setOnClickListener {
            DataSharingService.submitApprovedConsent(this, permissions)
            Toast.makeText(this, "Approved data categories synced to CYBERLAB X", Toast.LENGTH_LONG).show()
            finish()
        }

        btnDeny.setOnClickListener {
            DataSharingService.denyConsent(this)
            Toast.makeText(this, "Data sharing request denied.", Toast.LENGTH_SHORT).show()
            finish()
        }

        btnRevoke.setOnClickListener {
            DataSharingService.revokeAllPermissions(this)
            Toast.makeText(this, "All permissions revoked immediately.", Toast.LENGTH_SHORT).show()
            finish()
        }
    }
}
