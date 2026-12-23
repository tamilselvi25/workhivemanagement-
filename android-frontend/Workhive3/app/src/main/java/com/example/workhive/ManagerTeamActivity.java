package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.floatingactionbutton.FloatingActionButton;

public class ManagerTeamActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_team);

        // Back Button
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Add Team FAB
        FloatingActionButton fabAddTeam = findViewById(R.id.fabAddTeam);
        if (fabAddTeam != null) {
            fabAddTeam.setOnClickListener(v -> {
                // Navigate to Create Team page
                Intent intent = new Intent(ManagerTeamActivity.this, CreateTeamActivity.class);
                startActivity(intent);
            });
        }

        // Note: Logic for "View" buttons inside included layouts would typically require
        // finding them by ID if the includes have IDs, or iterating through the parent layout.
        // For now, the layout is static.
    }
}