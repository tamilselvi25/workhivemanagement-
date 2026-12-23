package com.example.workhive;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

public class AdminUploadFilesActivity extends AppCompatActivity {

    private static final int PICK_FILE_REQUEST_CODE = 101;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_upload_files);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        View btnDone = findViewById(R.id.btnDone);
        if (btnDone != null) {
            btnDone.setOnClickListener(v -> {
                Toast.makeText(AdminUploadFilesActivity.this, "Files Uploaded", Toast.LENGTH_SHORT).show();
                finish();
            });
        }

        View btnUpload = findViewById(R.id.btnUpload);
        if (btnUpload != null) {
            btnUpload.setOnClickListener(v -> openFilePicker());
        }

        View ivDelete = findViewById(R.id.ivDelete);
        if (ivDelete != null) {
            ivDelete.setOnClickListener(v -> {
                Toast.makeText(AdminUploadFilesActivity.this, "File Removed", Toast.LENGTH_SHORT).show();
            });
        }
    }

    private void openFilePicker() {
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.setType("*/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        startActivityForResult(Intent.createChooser(intent, "Select a File to Upload"), PICK_FILE_REQUEST_CODE);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_FILE_REQUEST_CODE && resultCode == Activity.RESULT_OK) {
            if (data != null && data.getData() != null) {
                Uri fileUri = data.getData();
                // You can now use this URI to upload the file or display its name
                Toast.makeText(this, "File selected: " + fileUri.getPath(), Toast.LENGTH_LONG).show();
            }
        }
    }
}