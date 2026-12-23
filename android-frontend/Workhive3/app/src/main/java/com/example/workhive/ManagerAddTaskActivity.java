package com.example.workhive;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class ManagerAddTaskActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_add_task);

        Button btnAddTask = findViewById(R.id.btnAddTask);
        if (btnAddTask != null) {
            btnAddTask.setOnClickListener(v -> {
                // Logic to add task
                Toast.makeText(ManagerAddTaskActivity.this, "Task Added Successfully", Toast.LENGTH_SHORT).show();
                finish();
            });
        }
    }
}