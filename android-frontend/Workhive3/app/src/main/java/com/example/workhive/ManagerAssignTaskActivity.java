package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class ManagerAssignTaskActivity extends AppCompatActivity {

    private View selectedItem = null;
    private String selectedEmployeeName = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_assign_task);

        // Find employee items (included layout IDs are accessible)
        View itemEmployee1 = findViewById(R.id.itemEmployee1);
        View itemEmployee2 = findViewById(R.id.itemEmployee2);
        View itemEmployee3 = findViewById(R.id.itemEmployee3);

        // Set selection background drawable programmatically to avoid affecting other pages
        if (itemEmployee1 != null) itemEmployee1.setBackgroundResource(R.drawable.item_selection_selector);
        if (itemEmployee2 != null) itemEmployee2.setBackgroundResource(R.drawable.item_selection_selector);
        if (itemEmployee3 != null) itemEmployee3.setBackgroundResource(R.drawable.item_selection_selector);

        // Set Click Listeners
        if (itemEmployee1 != null) {
            itemEmployee1.setOnClickListener(v -> selectEmployee(v, "Sarah Wilson"));
        }
        if (itemEmployee2 != null) {
            itemEmployee2.setOnClickListener(v -> selectEmployee(v, "John Davis"));
        }
        if (itemEmployee3 != null) {
            itemEmployee3.setOnClickListener(v -> selectEmployee(v, "Emily Brown"));
        }

        // Assign Button
        View btnAssignTask = findViewById(R.id.btnAssignTask);
        if (btnAssignTask != null) {
            btnAssignTask.setOnClickListener(v -> {
                if (selectedItem == null) {
                    Toast.makeText(ManagerAssignTaskActivity.this, "Please select an employee", Toast.LENGTH_SHORT).show();
                } else {
                    // Navigate to Pending Tasks (or Add Task as per previous requests, user wanted Pending Tasks in Turn 115, but Add Task in Turn 119?)
                    // In Turn 119: "when the mnager click the plus on button in manager pending tasks page it must go to this page [Add Task]"
                    // In Turn 121: "when i clcik assign task button in manager assign task page it must want to naviagte to manager pending tasks page"
                    // So the destination is ManagerPendingTasksActivity.
                    
                    Intent intent = new Intent(ManagerAssignTaskActivity.this, ManagerPendingTasksActivity.class);
                    // Pass the selected name if needed
                    intent.putExtra("EMPLOYEE_NAME", selectedEmployeeName); 
                    startActivity(intent);
                    finish();
                }
            });
        }
    }

    private void selectEmployee(View view, String name) {
        // Deselect previous
        if (selectedItem != null) {
            selectedItem.setSelected(false);
        }
        // Select new
        view.setSelected(true);
        selectedItem = view;
        selectedEmployeeName = name;
        Toast.makeText(this, "Selected: " + name, Toast.LENGTH_SHORT).show();
    }
}