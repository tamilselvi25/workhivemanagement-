package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class EmployeeMoreActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_employee_more);

        // Highlight More Tab
        highlightMoreTab();

        // Setup Bottom Navigation
        setupBottomNavigation();

        // Logout Button
        View btnLogout = findViewById(R.id.btnLogout);
        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                // Perform logout and navigate to LoginActivity
                Intent intent = new Intent(EmployeeMoreActivity.this, LoginActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            });
        }

        // Edit Icon
        View ivEditIcon = findViewById(R.id.ivEditIcon);
        if (ivEditIcon != null) {
            ivEditIcon.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMoreActivity.this, EmployeeEditProfileActivity.class);
                startActivity(intent);
            });
        }

        // Leave Request Option
        View leaveRequestOption = findViewById(R.id.leaveRequestOption);
        if (leaveRequestOption != null) {
            leaveRequestOption.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMoreActivity.this, EmployeeLeaveRequestActivity.class);
                startActivity(intent);
            });
        }
    }

    private void highlightMoreTab() {
        ImageView ivNavMore = findViewById(R.id.ivNavMore);
        TextView tvNavMore = findViewById(R.id.tvNavMore);
        
        if (ivNavMore != null) {
            ivNavMore.setImageTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.nav_icon_selected)));
        }
        if (tvNavMore != null) {
            tvNavMore.setTextColor(ContextCompat.getColor(this, R.color.nav_icon_selected));
        }
    }

    private void setupBottomNavigation() {
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMoreActivity.this, EmployeeDashboardActivity.class);
                startActivity(intent);
            });
        }
        
        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMoreActivity.this, EmployeeMyTasksActivity.class);
                startActivity(intent);
            });
        }
        
        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMoreActivity.this, EmployeeScheduleActivity.class);
                startActivity(intent);
            });
        }
        
        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                // Navigate directly to Edit Profile as requested
                Intent intent = new Intent(EmployeeMoreActivity.this, EmployeeEditProfileActivity.class);
                startActivity(intent);
            });
        }
    }
}