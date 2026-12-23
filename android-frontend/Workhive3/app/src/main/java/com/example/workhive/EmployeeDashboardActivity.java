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

public class EmployeeDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_employee_dashboard);

        // Highlight Home Tab
        highlightHomeTab();

        // Setup Bottom Navigation Listeners
        setupBottomNavigation();

        // Notification Bell
        ImageView ivBell = findViewById(R.id.ivBell);
        if (ivBell != null) {
            ivBell.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeDashboardActivity.this, EmployeeNotificationsActivity.class);
                startActivity(intent);
            });
        }

        // Calendar Icon -> Leave Request
        ImageView ivCalendar = findViewById(R.id.ivCalendar);
        if (ivCalendar != null) {
            ivCalendar.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeDashboardActivity.this, EmployeeLeaveRequestActivity.class);
                startActivity(intent);
            });
        }

        // Update Task Button
        View btnUpdateTask = findViewById(R.id.btnUpdateTask);
        if (btnUpdateTask != null) {
            btnUpdateTask.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeDashboardActivity.this, UpdateTaskActivity.class);
                startActivity(intent);
            });
        }
    }

    private void highlightHomeTab() {
        ImageView ivNavHome = findViewById(R.id.ivNavHome);
        TextView tvNavHome = findViewById(R.id.tvNavHome);
        
        if (ivNavHome != null) {
            ivNavHome.setImageTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.nav_icon_selected)));
        }
        if (tvNavHome != null) {
            tvNavHome.setTextColor(ContextCompat.getColor(this, R.color.nav_icon_selected));
        }
    }

    private void setupBottomNavigation() {
        // Home (Current)
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                // Already on Home, maybe refresh or scroll to top
            });
        }

        // Projects
        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeDashboardActivity.this, EmployeeMyTasksActivity.class);
                startActivity(intent);
            });
        }
        
        // Team
        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeDashboardActivity.this, EmployeeScheduleActivity.class);
                startActivity(intent);
            });
        }
        
        // More
        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                // Navigate to More Menu (EmployeeMoreActivity)
                Intent intent = new Intent(EmployeeDashboardActivity.this, EmployeeMoreActivity.class);
                startActivity(intent);
            });
        }
    }
}