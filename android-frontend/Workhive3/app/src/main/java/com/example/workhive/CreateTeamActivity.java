package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class CreateTeamActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_create_team);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        View btnCreateTeam = findViewById(R.id.btnCreateTeam);
        if (btnCreateTeam != null) {
            btnCreateTeam.setOnClickListener(v -> {
                Intent intent = new Intent(CreateTeamActivity.this, ManagerTeamsActivity.class);
                startActivity(intent);
            });
        }
    }
}