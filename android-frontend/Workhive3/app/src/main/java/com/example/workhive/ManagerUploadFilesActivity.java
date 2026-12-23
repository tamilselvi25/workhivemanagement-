package com.example.workhive;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.AppCompatButton;

public class ManagerUploadFilesActivity extends AppCompatActivity {

    private static final int PICK_FILE_REQUEST = 1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_upload_files);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Upload Area Click
        LinearLayout layoutUploadArea = findViewById(R.id.layoutUploadArea);
        if (layoutUploadArea != null) {
            layoutUploadArea.setOnClickListener(v -> openFileChooser());
        }

        // Browse Button
        AppCompatButton btnBrowse = findViewById(R.id.btnBrowse);
        if (btnBrowse != null) {
            btnBrowse.setOnClickListener(v -> openFileChooser());
        }

        // Done Button
        AppCompatButton btnDone = findViewById(R.id.btnDone);
        if (btnDone != null) {
            btnDone.setOnClickListener(v -> {
                Toast.makeText(this, "Files Uploaded Successfully", Toast.LENGTH_SHORT).show();
                finish();
            });
        }
        
        // Delete Button for existing item
        View btnDelete1 = findViewById(R.id.btnDelete1);
        if (btnDelete1 != null) {
            btnDelete1.setOnClickListener(v -> {
                View itemFile1 = findViewById(R.id.itemFile1);
                if (itemFile1 != null) itemFile1.setVisibility(View.GONE);
                Toast.makeText(this, "File Removed", Toast.LENGTH_SHORT).show();
            });
        }
    }

    private void openFileChooser() {
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.setType("*/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        try {
            startActivityForResult(Intent.createChooser(intent, "Select a File to Upload"), PICK_FILE_REQUEST);
        } catch (android.content.ActivityNotFoundException ex) {
            Toast.makeText(this, "Please install a File Manager.", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE_REQUEST && resultCode == RESULT_OK) {
            if (data != null && data.getData() != null) {
                Uri uri = data.getData();
                Toast.makeText(this, "File Selected: " + uri.getPath(), Toast.LENGTH_SHORT).show();
                // In a real app, we would add this file to the list
            }
        }
    }
}