package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;

public class ManagerMoreActivity extends AppCompatActivity {

    private ImageView ivProfileAvatar;

    // Launcher for picking image from Gallery
    private final ActivityResultLauncher<String> mGetContent = registerForActivityResult(new ActivityResultContracts.GetContent(),
            uri -> {
                // Handle the returned Uri
                if (uri != null) {
                    ivProfileAvatar.setImageURI(uri);
                    Toast.makeText(this, "Profile photo updated", Toast.LENGTH_SHORT).show();
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_manager_more);

        ivProfileAvatar = findViewById(R.id.ivProfileAvatar);

        // Setup Bottom Navigation
        // Home Tab (Index 0)
        View navHomeItem = findViewById(R.id.nav_home);
        if (navHomeItem != null) {
            navHomeItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerMoreActivity.this, ManagerDashboardActivity.class);
                startActivity(intent);
            });
        }
        
        // Projects Tab (Index 1)
        View navProjectsItem = findViewById(R.id.nav_projects);
        if (navProjectsItem != null) {
            navProjectsItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerMoreActivity.this, ManagerProjectsActivity.class);
                startActivity(intent);
            });
        }
        
        // Team Tab (Index 2)
        View navTeamItem = findViewById(R.id.nav_team);
        if (navTeamItem != null) {
            navTeamItem.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerMoreActivity.this, ManagerTeamActivity.class);
                startActivity(intent);
            });
        }
        
        // More Tab (Index 4) - Current Page

        // Setup Edit Profile Button
        View btnEditProfile = findViewById(R.id.btnEditProfile);
        if (btnEditProfile != null) {
            btnEditProfile.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerMoreActivity.this, ManagerEditProfileActivity.class);
                startActivity(intent);
            });
        }

        // Setup Camera Button - Only access gallery as requested
        View btnCamera = findViewById(R.id.btnCamera);
        if (btnCamera != null) {
            btnCamera.setOnClickListener(v -> {
                // Directly open gallery picker
                mGetContent.launch("image/*");
            });
        }
        
        // Logout Button
        View btnLogout = findViewById(R.id.btnLogout);
        if (btnLogout != null) {
             btnLogout.setOnClickListener(v -> {
                Intent intent = new Intent(ManagerMoreActivity.this, LoginActivity.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(intent);
            });
        }
    }
}