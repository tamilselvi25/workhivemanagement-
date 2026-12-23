package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class HrDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hr_dashboard);

        // Employee Directory Items
        View employee1 = findViewById(R.id.itemEmployee1);
        View employee2 = findViewById(R.id.itemEmployee2);
        View employee3 = findViewById(R.id.itemEmployee3);

        if (employee1 != null) {
            employee1.setOnClickListener(v -> openEmployeeDetails());
        }
        if (employee2 != null) {
            employee2.setOnClickListener(v -> openEmployeeDetails());
        }
        if (employee3 != null) {
            employee3.setOnClickListener(v -> openEmployeeDetails());
        }

        // Quick Actions
        Button leaveRequestsButton = findViewById(R.id.btnLeaveRequests);
        if(leaveRequestsButton != null) {
            leaveRequestsButton.setOnClickListener(v -> {
                Intent intent = new Intent(HrDashboardActivity.this, HrLeaveManagementActivity.class);
                startActivity(intent);
            });
        }

        Button attendanceButton = findViewById(R.id.btnAttendance);
        if(attendanceButton != null) {
            attendanceButton.setOnClickListener(v -> {
                Intent intent = new Intent(HrDashboardActivity.this, HrAttendanceActivity.class);
                startActivity(intent);
            });
        }
        
        // Welcome Card Edit Icon
        ImageView editIcon = findViewById(R.id.ivEditIcon);
        if (editIcon != null) {
            editIcon.setOnClickListener(v -> {
                Intent intent = new Intent(HrDashboardActivity.this, HrEditProfileActivity.class);
                startActivity(intent);
            });
        }

        // Bottom Navigation
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> { /* Already on Home */ });
        }

        View navAddEmployee = findViewById(R.id.nav_hr_add_employee);
        if (navAddEmployee != null) {
            navAddEmployee.setOnClickListener(v -> {
                Intent intent = new Intent(HrDashboardActivity.this, HrCreateEmployeeActivity.class);
                startActivity(intent);
            });
        }

        View navMore = findViewById(R.id.nav_more);
        if (navMore != null) {
            navMore.setOnClickListener(v -> {
                Intent intent = new Intent(HrDashboardActivity.this, HrEditProfileActivity.class);
                startActivity(intent);
            });
        }
    }

    private void openEmployeeDetails() {
        Intent intent = new Intent(HrDashboardActivity.this, HrEmployeeDetailsActivity.class);
        startActivity(intent);
    }
}