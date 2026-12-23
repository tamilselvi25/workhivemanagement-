package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;

import androidx.appcompat.app.AppCompatActivity;

public class AdminEditEmployeeActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_edit_employee);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        View btnUploadResume = findViewById(R.id.btnUploadResume);
        if (btnUploadResume != null) {
            btnUploadResume.setOnClickListener(v -> {
                Intent intent = new Intent(AdminEditEmployeeActivity.this, AdminUploadFilesActivity.class);
                startActivity(intent);
            });
        }

        View btnCreate = findViewById(R.id.btnCreate);
        if (btnCreate != null) {
            btnCreate.setOnClickListener(v -> {
                Intent intent = new Intent(AdminEditEmployeeActivity.this, AdminCreateAccountActivity.class);
                startActivity(intent);
            });
        }
    }
}