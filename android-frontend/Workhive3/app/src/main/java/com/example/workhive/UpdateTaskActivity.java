package com.example.workhive;

import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class UpdateTaskActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_update_task);

        // Back Button
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Update Button
        View btnUpdateTask = findViewById(R.id.btnUpdateTask);
        if (btnUpdateTask != null) {
            btnUpdateTask.setOnClickListener(v -> {
                Toast.makeText(UpdateTaskActivity.this, "Task Updated", Toast.LENGTH_SHORT).show();
                finish();
            });
        }
    }
}