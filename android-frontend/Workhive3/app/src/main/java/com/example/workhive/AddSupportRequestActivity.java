package com.example.workhive;

import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class AddSupportRequestActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_support_request);

        // Back Button
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Issue Type Spinner
        Spinner spinnerIssueType = findViewById(R.id.spinnerIssueType);
        String[] issueTypes = {"Technical Issue", "Resource Request", "General Inquiry"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, issueTypes);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerIssueType.setAdapter(adapter);

        // Submit Button
        View btnSubmitRequest = findViewById(R.id.btnSubmitRequest);
        if (btnSubmitRequest != null) {
            btnSubmitRequest.setOnClickListener(v -> {
                Toast.makeText(AddSupportRequestActivity.this, "Support Request Submitted", Toast.LENGTH_SHORT).show();
                finish();
            });
        }
    }
}