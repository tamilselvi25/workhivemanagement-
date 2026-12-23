package com.example.workhive;

import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class ManagerSendRequestActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_send_request);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Setup Request Type Spinner
        Spinner spinnerRequestType = findViewById(R.id.spinnerRequestType);
        if (spinnerRequestType != null) {
            String[] requestTypes = {"Select Request Type", "Budget", "Time extend", "Add member"};
            ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, requestTypes);
            adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
            spinnerRequestType.setAdapter(adapter);
        }

        View btnSend = findViewById(R.id.btnSendRequest);
        if (btnSend != null) {
            btnSend.setOnClickListener(v -> {
                Toast.makeText(ManagerSendRequestActivity.this, "Request Sent Successfully", Toast.LENGTH_SHORT).show();
                finish();
            });
        }
    }
}