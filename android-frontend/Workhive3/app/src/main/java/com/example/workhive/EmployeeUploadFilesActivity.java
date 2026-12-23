package com.example.workhive;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

public class EmployeeUploadFilesActivity extends AppCompatActivity {

    private static final int PICK_FILE_REQUEST_CODE = 100;
    private TextView tvName, tvSize, tvDate;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_employee_upload_files);

        tvName = findViewById(R.id.tvName);
        tvSize = findViewById(R.id.tvSize);
        tvDate = findViewById(R.id.tvDate); // Assuming you add an ID `tvDate` to the 'Today' TextView

        // Back Button
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Upload Button
        View btnUpload = findViewById(R.id.btnUpload);
        if (btnUpload != null) {
            btnUpload.setOnClickListener(v -> openFilePicker());
        }

        // Done Button
        View btnDone = findViewById(R.id.btnDone);
        if (btnDone != null) {
            btnDone.setOnClickListener(v -> finish());
        }

        // Delete Icon
        ImageView ivDelete = findViewById(R.id.ivDelete);
        if (ivDelete != null) {
            ivDelete.setOnClickListener(v -> {
                // Logic to clear the file preview
                tvName.setText("Project Brief.pdf");
                tvSize.setText("2.4 MB");
                // tvDate.setText("Today");
                Toast.makeText(EmployeeUploadFilesActivity.this, "File removed", Toast.LENGTH_SHORT).show();
            });
        }
    }

    private void openFilePicker() {
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.setType("*/*");
        startActivityForResult(intent, PICK_FILE_REQUEST_CODE);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE_REQUEST_CODE && resultCode == Activity.RESULT_OK) {
            if (data != null && data.getData() != null) {
                Uri fileUri = data.getData();
                // You would typically get file details (name, size) from the Uri
                // For this demo, we'll just show the Uri and a placeholder size
                tvName.setText(fileUri.getPath());
                tvSize.setText("..."); 
                // tvDate.setText("Today");
                Toast.makeText(this, "File selected: " + fileUri.getPath(), Toast.LENGTH_LONG).show();
            }
        }
    }
}