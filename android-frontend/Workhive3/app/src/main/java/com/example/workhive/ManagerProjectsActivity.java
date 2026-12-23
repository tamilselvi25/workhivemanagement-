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

import java.util.ArrayList;
import java.util.List;

public class ManagerProjectsActivity extends AppCompatActivity implements View.OnClickListener {

    private TextView tabAll, tabActive, tabCompleted, tabOnHold;
    private View projectActive, projectOntrack, projectAtrisk;
    private List<TextView> tabs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_projects);

        // Initialize Tabs
        tabAll = findViewById(R.id.tabAll);
        tabActive = findViewById(R.id.tabActive);
        tabCompleted = findViewById(R.id.tabCompleted);
        tabOnHold = findViewById(R.id.tabOnHold);

        // Initialize Project Items
        projectActive = findViewById(R.id.project_active);
        projectOntrack = findViewById(R.id.project_ontrack);
        projectAtrisk = findViewById(R.id.project_atrisk);

        // Group tabs for easier management
        tabs = new ArrayList<>();
        tabs.add(tabAll);
        tabs.add(tabActive);
        tabs.add(tabCompleted);
        tabs.add(tabOnHold);

        // Set OnClick Listeners for tabs
        for (TextView tab : tabs) {
            tab.setOnClickListener(this);
        }

        // Set initial state for tabs
        selectTab(tabAll);

        // Add Client Project Button
        ImageView ivAdd = findViewById(R.id.ivAdd);
        if (ivAdd != null) {
            ivAdd.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerProjectsActivity.this, AddClientProjectActivity.class);
                startActivity(intent);
            });
        }

        // Highlight Projects Tab
        highlightProjectsTab();

        // Setup Bottom Navigation
        setupBottomNavigation();
    }

    @Override
    public void onClick(View v) {
        if (v instanceof TextView) {
            selectTab((TextView) v);
        }
    }

    private void selectTab(TextView selectedTab) {
        // Reset all tabs to unselected state
        for (TextView tab : tabs) {
            tab.setBackgroundResource(R.drawable.bg_chip_unselected);
            tab.setTextColor(getResources().getColor(R.color.text_secondary));
        }

        // Set the selected tab's style
        selectedTab.setBackgroundResource(R.drawable.bg_chip_selected);
        selectedTab.setTextColor(getResources().getColor(R.color.white));

        // Default visibility
        projectActive.setVisibility(View.GONE);
        projectOntrack.setVisibility(View.GONE);
        projectAtrisk.setVisibility(View.GONE);

        // Show the correct project list based on the selected tab
        int id = selectedTab.getId();
        if (id == R.id.tabAll) {
            projectActive.setVisibility(View.VISIBLE);
            projectOntrack.setVisibility(View.VISIBLE);
            projectAtrisk.setVisibility(View.VISIBLE);
        } else if (id == R.id.tabActive) {
            projectActive.setVisibility(View.VISIBLE);
        } else if (id == R.id.tabCompleted) {
            // No completed projects in this example, so hide all
        } else if (id == R.id.tabOnHold) {
            projectAtrisk.setVisibility(View.VISIBLE);
        }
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
                Intent intent = new Intent(ManagerProjectsActivity.this, ManagerDashboardActivity.class);
                startActivity(intent);
            });
        }
        
        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                // Already on Projects
            });
        }
        
        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerProjectsActivity.this, ManagerTeamActivity.class);
                startActivity(intent);
            });
        }
        
        View navMoreItem = findViewById(R.id.nav_more);
        if (navMoreItem != null) {
            navMoreItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerProjectsActivity.this, ManagerEditProfileActivity.class);
                startActivity(intent);
            });
        }
    }
}