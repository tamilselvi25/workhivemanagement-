package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class ReportsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_reports);

        // Setup Navigation
        LinearLayout bottomNav = findViewById(R.id.bottomNav);
        
        // Projects Tab (Index 1)
        View navProjectsItem = bottomNav.getChildAt(1);
        navProjectsItem.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(ReportsActivity.this, ProjectsActivity.class);
                startActivity(intent);
            }
        });
        
        // Team Tab (Index 2)
        View navTeamItem = bottomNav.getChildAt(2);
        navTeamItem.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(ReportsActivity.this, TeamActivity.class);
                startActivity(intent);
            }
        });

        // More Tab (Index 4)
        View navMoreItem = bottomNav.getChildAt(4);
        navMoreItem.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(ReportsActivity.this, MoreActivity.class);
                startActivity(intent);
            }
        });
    }
}