package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class AddClientProjectActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_client_project);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        View btnAssign = findViewById(R.id.btnAssignProject);
        if (btnAssign != null) {
            btnAssign.setOnClickListener(v -> {
                Intent intent = new Intent(AddClientProjectActivity.this, CreateTeamActivity.class);
                startActivity(intent);
            });
        }
    }
}