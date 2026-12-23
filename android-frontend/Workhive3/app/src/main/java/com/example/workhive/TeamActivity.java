package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class TeamActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_team);

        // Highlight Team Tab
        highlightTeamTab();

        // Setup Bottom Navigation
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(TeamActivity.this, DashboardActivity.class);
                startActivity(intent);
            });
        }
        
        // Projects Tab
        View navProjects = findViewById(R.id.nav_projects);
        if (navProjects != null) {
            navProjects.setOnClickListener(v -> {
                Intent intent = new Intent(TeamActivity.this, ProjectsActivity.class);
                startActivity(intent);
            });
        }

        // More Tab
        View navMore = findViewById(R.id.nav_more);
        if (navMore != null) {
            navMore.setOnClickListener(v -> {
                Intent intent = new Intent(TeamActivity.this, EditProfileActivity.class);
                startActivity(intent);
            });
        }

        View.OnClickListener profileClickListener = v -> {
            Intent intent = new Intent(TeamActivity.this, EmployeeProfileActivity.class);
            startActivity(intent);
        };

        View managerProfile = findViewById(R.id.managerProfile);
        if (managerProfile != null) {
            managerProfile.setOnClickListener(profileClickListener);
        }

        LinearLayout teamMembersLayout = findViewById(R.id.teamMembersLayout);
        if (teamMembersLayout != null) {
            for (int i = 0; i < teamMembersLayout.getChildCount(); i++) {
                View member = teamMembersLayout.getChildAt(i);
                member.setOnClickListener(profileClickListener);
            }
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
}