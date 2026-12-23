package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class HrProfileSettingsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hr_profile_settings);

        // Edit Icon
        ImageView ivEditIcon = findViewById(R.id.ivEditIcon);
        if (ivEditIcon != null) {
            ivEditIcon.setOnClickListener(v -> {
                Intent intent = new Intent(HrProfileSettingsActivity.this, HrEditProfileActivity.class);
                startActivity(intent);
            });
        }

        // Logout Button
        View btnLogout = findViewById(R.id.btnLogout);
        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                Intent intent = new Intent(HrProfileSettingsActivity.this, LoginActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            });
        }
        
        // Setup Bottom Navigation (You might want to make this consistent across activities)
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(HrProfileSettingsActivity.this, HrDashboardActivity.class);
                startActivity(intent);
            });
        }

        View navAddEmployee = findViewById(R.id.nav_add_employee);
        if (navAddEmployee != null) {
            navAddEmployee.setOnClickListener(v -> {
                Intent intent = new Intent(HrProfileSettingsActivity.this, HrCreateEmployeeActivity.class);
                startActivity(intent);
            });
        }
        
        // "More" is the current page, so no action needed or refresh
    }
}