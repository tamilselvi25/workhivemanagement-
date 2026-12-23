package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;

import androidx.appcompat.app.AppCompatActivity;

public class TeamDetailsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_team_details);

        View.OnClickListener profileClickListener = v -> {
            Intent intent = new Intent(TeamDetailsActivity.this, EmployeeProfileActivity.class);
            startActivity(intent);
        };

        // Manager
        View manager1 = findViewById(R.id.manager1);
        if (manager1 != null) {
            manager1.setOnClickListener(profileClickListener);
        }

        // Team Members
        LinearLayout teamMembersLayout = findViewById(R.id.teamMembersLayout); // Assuming you add this ID
        if (teamMembersLayout != null) {
            for (int i = 0; i < teamMembersLayout.getChildCount(); i++) {
                View member = teamMembersLayout.getChildAt(i);
                member.setOnClickListener(profileClickListener);
            }
        }
        
        // Back button
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
    }
}