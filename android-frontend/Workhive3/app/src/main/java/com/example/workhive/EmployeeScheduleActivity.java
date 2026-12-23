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

public class EmployeeScheduleActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_employee_schedule);

        // Highlight Team Tab
        highlightTeamTab();

        // Setup Bottom Navigation
        setupBottomNavigation();

        // Add Reminders Button
        View btnAddReminders = findViewById(R.id.btnAddReminders);
        if (btnAddReminders != null) {
            btnAddReminders.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeScheduleActivity.this, AddReminderActivity.class);
                startActivity(intent);
            });
        }
    }

    private void highlightTeamTab() {
        ImageView ivNavTeam = findViewById(R.id.ivNavTeam);
        TextView tvNavTeam = findViewById(R.id.tvNavTeam);
        
        if (ivNavTeam != null) {
            ivNavTeam.setImageTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.nav_icon_selected)));
        }
        if (tvNavTeam != null) {
            tvNavTeam.setTextColor(ContextCompat.getColor(this, R.color.nav_icon_selected));
        }
    }

    private void setupBottomNavigation() {
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeScheduleActivity.this, EmployeeDashboardActivity.class);
                startActivity(intent);
            });
        }
        
        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeScheduleActivity.this, EmployeeMyTasksActivity.class);
                startActivity(intent);
            });
        }
        
        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                // Already on Team/Schedule page
            });
        }
        
        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                // Navigate directly to Edit Profile as requested
                Intent intent = new Intent(EmployeeScheduleActivity.this, EmployeeEditProfileActivity.class);
                startActivity(intent);
            });
        }
    }
}