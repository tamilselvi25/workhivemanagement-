package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class ManagerActiveProjectsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_active_projects);

        // Back button navigation
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Navigate to Project Details
        View itemActiveProject1 = findViewById(R.id.itemActiveProject1);
        if (itemActiveProject1 != null) {
            itemActiveProject1.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerActiveProjectsActivity.this, ManagerProjectDetailsActivity.class);
                startActivity(intent);
            });
        }

        View itemActiveProject2 = findViewById(R.id.itemActiveProject2);
        if (itemActiveProject2 != null) {
            itemActiveProject2.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerActiveProjectsActivity.this, ManagerProjectDetailsActivity.class);
                startActivity(intent);
            });
        }
    }
}