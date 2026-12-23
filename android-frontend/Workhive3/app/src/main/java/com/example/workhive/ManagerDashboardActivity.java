package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

import com.google.android.material.floatingactionbutton.FloatingActionButton;

public class ManagerDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_dashboard);

        // Highlight Home Tab
        highlightHomeTab();

        // Setup Bottom Navigation
        setupBottomNavigation();

        // Review Work Actions
        Button btnApprove = findViewById(R.id.btnApprove1);
        if (btnApprove != null) {
            btnApprove.setOnClickListener(v -> Toast.makeText(ManagerDashboardActivity.this, "Work Approved", Toast.LENGTH_SHORT).show());
        }

        Button btnReject = findViewById(R.id.btnReject1);
        if (btnReject != null) {
            btnReject.setOnClickListener(v -> Toast.makeText(ManagerDashboardActivity.this, "Work Rejected", Toast.LENGTH_SHORT).show());
        }

        // FAB for sending a request
        FloatingActionButton fabAddTask = findViewById(R.id.fabAddTask);
        if (fabAddTask != null) {
            fabAddTask.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerDashboardActivity.this, ManagerSendRequestActivity.class);
                startActivity(intent);
            });
        }

        // Notification Bell
        ImageView ivBell = findViewById(R.id.ivBell);
        if (ivBell != null) {
            ivBell.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerDashboardActivity.this, ManagerNotificationsActivity.class);
                startActivity(intent);
            });
        }
        
        // Placeholder for View buttons logic can be added here if needed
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
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                // Already on Home
            });
        }

        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerDashboardActivity.this, ManagerProjectsActivity.class);
                startActivity(intent);
            });
        }

        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerDashboardActivity.this, ManagerTeamActivity.class);
                startActivity(intent);
            });
        }

        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                // Navigate directly to ManagerEditProfileActivity as requested
                Intent intent = new Intent(ManagerDashboardActivity.this, ManagerEditProfileActivity.class);
                startActivity(intent);
            });
        }
    }
}