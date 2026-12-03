package com.cyberlabx.companion

import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.cyberlabx.companion.service.DataSharingService

/**
 * MainActivity
 * Displays connection state to CYBERLAB X and initiates consent pairing.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var statusText: TextView
    private lateinit var btnPair: Button
    private lateinit var btnRevoke: Button

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        statusText = findViewById(R.id.tvConnectionStatus)
        btnPair = findViewById(R.id.btnInitiateConsent)
        btnRevoke = findViewById(R.id.btnRevokeAll)

        val isUsbConnected = intent.getBooleanExtra("USB_CONNECTED", true)
        if (isUsbConnected) {
            statusText.text = "Connected via USB Type-C to CYBERLAB X\nTarget Host: Authorized Workstation"
        }

        btnPair.setOnClickListener {
            val intent = Intent(this, ConsentActivity::class.java)
            startActivity(intent)
        }

        btnRevoke.setOnClickListener {
            DataSharingService.revokeAllPermissions(this)
            statusText.text = "All Data Sharing Permissions Revoked."
        }
    }
}
