package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.util.Log;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.android.material.floatingactionbutton.FloatingActionButton;

public class TeamsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_teams);
        
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    finish();
                }
            });
        }

        // Navigate to TeamDetailsActivity when Team A View Button is clicked
        View btnViewTeam1 = findViewById(R.id.btnViewTeam1);
        if (btnViewTeam1 != null) {
            btnViewTeam1.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    Intent intent = new Intent(TeamsActivity.this, TeamDetailsActivity.class);
                    startActivity(intent);
                }
            });
        }

        // Find FAB and navigate to CreateTeamActivity
        // Added log to verify click - Final Confirmation 19
        FloatingActionButton fabAddTeam = findViewById(R.id.fabAddTeam);
        if (fabAddTeam != null) {
            fabAddTeam.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    Log.d("TeamsActivity", "FAB Add Team clicked - Launching CreateTeamActivity");
                    Intent intent = new Intent(TeamsActivity.this, CreateTeamActivity.class);
                    startActivity(intent);
                }
            });
        }
    }
}