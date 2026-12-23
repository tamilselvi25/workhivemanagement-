package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class EmployeeMyTasksActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_employee_my_tasks);

        // Highlight Projects Tab
        highlightProjectsTab();

        // Setup Bottom Navigation
        setupBottomNavigation();
    }

    private void highlightProjectsTab() {
        ImageView ivNavProjects = findViewById(R.id.ivNavProjects);
        TextView tvNavProjects = findViewById(R.id.tvNavProjects);
        
        if (ivNavProjects != null) {
            ivNavProjects.setImageTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.nav_icon_selected)));
        }
        if (tvNavProjects != null) {
            tvNavProjects.setTextColor(ContextCompat.getColor(this, R.color.nav_icon_selected));
        }
    }

    private void setupBottomNavigation() {
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMyTasksActivity.this, EmployeeDashboardActivity.class);
                startActivity(intent);
            });
        }

        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                // Already on Projects page
            });
        }

        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(EmployeeMyTasksActivity.this, EmployeeScheduleActivity.class);
                startActivity(intent);
            });
        }
        
        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                // Navigate directly to Edit Profile as requested
                Intent intent = new Intent(EmployeeMyTasksActivity.this, EmployeeEditProfileActivity.class);
                startActivity(intent);
            });
        }
    }
}