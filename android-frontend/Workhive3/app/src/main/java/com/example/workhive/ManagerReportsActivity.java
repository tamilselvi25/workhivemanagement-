package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class ManagerReportsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_reports);

        // Setup Bottom Navigation
        // Home Tab (Index 0)
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerReportsActivity.this, ManagerDashboardActivity.class);
                startActivity(intent);
            });
        }
        
        // Projects Tab (Index 1)
        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerReportsActivity.this, ManagerProjectsActivity.class);
                startActivity(intent);
            });
        }
        
        // Team Tab (Index 2)
        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerReportsActivity.this, ManagerTeamActivity.class);
                startActivity(intent);
            });
        }
        
        // Reports Tab (Index 3) - Current Page
        
        // More Tab (Index 4)
        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerReportsActivity.this, MoreActivity.class); // Or ManagerMoreActivity
                startActivity(intent);
            });
        }
    }
}