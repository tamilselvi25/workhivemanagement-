package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class DashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        // Highlight Home tab
        highlightHomeTab();

        // Setup navigation
        setupBottomNavigation();

        // Bell Icon
        ImageView ivBell = findViewById(R.id.ivBell);
        if (ivBell != null) {
            ivBell.setOnClickListener(v -> startActivity(new Intent(DashboardActivity.this, NotificationsActivity.class)));
        }

        // Approval Buttons
        setupApprovalButtons();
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
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> { /* Already on Home */ });
        }

        View navProjects = findViewById(R.id.nav_projects);
        if (navProjects != null) {
            navProjects.setOnClickListener(v -> startActivity(new Intent(DashboardActivity.this, ProjectsActivity.class)));
        }

        View navTeam = findViewById(R.id.nav_team);
        if (navTeam != null) {
            navTeam.setOnClickListener(v -> startActivity(new Intent(DashboardActivity.this, TeamActivity.class)));
        }

        View navMore = findViewById(R.id.nav_more);
        if (navMore != null) {
            navMore.setOnClickListener(v -> {
                // As requested, navigate to Edit Profile
                Intent intent = new Intent(DashboardActivity.this, EditProfileActivity.class);
                startActivity(intent);
            });
        }
    }

    private void setupApprovalButtons() {
        View btnApprove1 = findViewById(R.id.btnApprove1);
        if (btnApprove1 != null) btnApprove1.setOnClickListener(v -> Toast.makeText(this, "Approved", Toast.LENGTH_SHORT).show());
        
        View btnReject1 = findViewById(R.id.btnReject1);
        if (btnReject1 != null) btnReject1.setOnClickListener(v -> Toast.makeText(this, "Rejected", Toast.LENGTH_SHORT).show());

        View btnApprove2 = findViewById(R.id.btnApprove2);
        if (btnApprove2 != null) btnApprove2.setOnClickListener(v -> Toast.makeText(this, "Approved", Toast.LENGTH_SHORT).show());
        
        View btnReject2 = findViewById(R.id.btnReject2);
        if (btnReject2 != null) btnReject2.setOnClickListener(v -> Toast.makeText(this, "Rejected", Toast.LENGTH_SHORT).show());
    }
}