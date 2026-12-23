package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

import java.util.ArrayList;
import java.util.List;

public class ProjectsActivity extends AppCompatActivity implements View.OnClickListener {

    private TextView tabAll, tabActive, tabCompleted, tabOnHold;
    private View allProjects, activeProjects, completedProjects, onHoldProjects;
    private List<TextView> tabs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_projects);

        // Initialize Tabs
        tabAll = findViewById(R.id.tabAll);
        tabActive = findViewById(R.id.tabActive);
        tabCompleted = findViewById(R.id.tabCompleted);
        tabOnHold = findViewById(R.id.tabOnHold);

        // Initialize Project Lists
        allProjects = findViewById(R.id.allProjects);
        activeProjects = findViewById(R.id.activeProjects);
        completedProjects = findViewById(R.id.completedProjects);
        onHoldProjects = findViewById(R.id.onHoldProjects);

        // Group tabs for easier management
        tabs = new ArrayList<>();
        tabs.add(tabAll);
        tabs.add(tabActive);
        tabs.add(tabCompleted);
        tabs.add(tabOnHold);

        // Set OnClick Listeners
        tabAll.setOnClickListener(this);
        tabActive.setOnClickListener(this);
        tabCompleted.setOnClickListener(this);
        tabOnHold.setOnClickListener(this);

        // Set initial state
        selectTab(tabAll);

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
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(ProjectsActivity.this, DashboardActivity.class);
                startActivity(intent);
            });
        }
        
        // Projects Tab (Current)
        View navProjects = findViewById(R.id.nav_projects);
        if (navProjects != null) {
            navProjects.setOnClickListener(v -> {
                // Already on Projects
            });
        }

        View navTeam = findViewById(R.id.nav_team);
        if (navTeam != null) {
            navTeam.setOnClickListener(v -> {
                Intent intent = new Intent(ProjectsActivity.this, TeamActivity.class);
                startActivity(intent);
            });
        }

        View navMore = findViewById(R.id.nav_more);
        if (navMore != null) {
            navMore.setOnClickListener(v -> {
                Intent intent = new Intent(ProjectsActivity.this, EditProfileActivity.class);
                startActivity(intent);
            });
        }
    }

    @Override
    public void onClick(View v) {
        selectTab((TextView) v);
    }

    private void selectTab(TextView selectedTab) {
        // Reset all tabs to unselected state
        for (TextView tab : tabs) {
            tab.setBackgroundResource(R.drawable.bg_chip_unselected);
            tab.setTextColor(getResources().getColor(R.color.chip_unselected_text));
        }

        // Set the selected tab's style
        selectedTab.setBackgroundResource(R.drawable.bg_chip_selected);
        selectedTab.setTextColor(getResources().getColor(R.color.chip_selected_text));

        // Hide all project lists
        allProjects.setVisibility(View.GONE);
        activeProjects.setVisibility(View.GONE);
        completedProjects.setVisibility(View.GONE);
        onHoldProjects.setVisibility(View.GONE);

        // Show the correct project list based on the selected tab
        if (selectedTab.getId() == R.id.tabAll) {
            allProjects.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.tabActive) {
            activeProjects.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.tabCompleted) {
            completedProjects.setVisibility(View.VISIBLE);
        } else if (selectedTab.getId() == R.id.tabOnHold) {
            onHoldProjects.setVisibility(View.VISIBLE);
        }
    }
}