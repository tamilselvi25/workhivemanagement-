package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class ManagerTeamsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_teams);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        View fab = findViewById(R.id.fabAddTeam);
        if (fab != null) {
            fab.setOnClickListener(v -> {
                // Navigate to Create Team page
                Intent intent = new Intent(ManagerTeamsActivity.this, CreateTeamActivity.class);
                startActivity(intent);
            });
        }
    }
}