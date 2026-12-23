package com.example.workhive;

import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class EmployeeLeaveRequestActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_employee_leave_request);

        // Back Button
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Add Request Button
        View btnAddRequest = findViewById(R.id.btnAddRequest);
        if (btnAddRequest != null) {
            btnAddRequest.setOnClickListener(v -> {
                Toast.makeText(EmployeeLeaveRequestActivity.this, "Leave Request Submitted", Toast.LENGTH_SHORT).show();
                finish();
            });
        }
    }
}