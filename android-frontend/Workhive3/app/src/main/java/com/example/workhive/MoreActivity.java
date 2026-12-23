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

public class MoreActivity extends AppCompatActivity {

    private ImageView ivProfileAvatar;

    // Launcher for picking image from Gallery
    private final ActivityResultLauncher<String> mGetContent = registerForActivityResult(new ActivityResultContracts.GetContent(),
            uri -> {
                if (uri != null) {
                    ivProfileAvatar.setImageURI(uri);
                    Toast.makeText(this, "Profile photo updated", Toast.LENGTH_SHORT).show();
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_more); // Explicitly load the Menu layout

        ivProfileAvatar = findViewById(R.id.ivProfileAvatar);

        // Setup Bottom Navigation
        LinearLayout bottomNav = findViewById(R.id.bottomNav);
        if (bottomNav != null) {
            // Home Tab
            View navHomeItem = findViewById(R.id.nav_home);
            if (navHomeItem != null) {
                navHomeItem.setOnClickListener(v -> {
                    Intent intent = new Intent(MoreActivity.this, DashboardActivity.class);
                    startActivity(intent);
                });
            }

            // Projects Tab
            View navProjectsItem = findViewById(R.id.nav_projects);
            if (navProjectsItem != null) {
                navProjectsItem.setOnClickListener(v -> {
                    Intent intent = new Intent(MoreActivity.this, ProjectsActivity.class);
                    startActivity(intent);
                });
            }
            
            // Team Tab
            View navTeamItem = findViewById(R.id.nav_team);
            if (navTeamItem != null) {
                navTeamItem.setOnClickListener(v -> {
                    Intent intent = new Intent(MoreActivity.this, TeamActivity.class);
                    startActivity(intent);
                });
            }

            // More Tab (Current)
        }

        // Setup Edit Profile Button - Navigates to EditProfileActivity
        ImageButton btnEditProfile = findViewById(R.id.btnEditProfile);
        if (btnEditProfile != null) {
            btnEditProfile.setOnClickListener(v -> {
                Intent intent = new Intent(MoreActivity.this, EditProfileActivity.class);
                startActivity(intent);
            });
        }

        // Setup Camera Button
        ImageButton btnCamera = findViewById(R.id.btnCamera);
        if (btnCamera != null) {
            btnCamera.setOnClickListener(v -> mGetContent.launch("image/*"));
        }
        
        // Logout Button
        View btnLogout = findViewById(R.id.btnLogout);
        if (btnLogout != null) {
             btnLogout.setOnClickListener(v -> {
                Intent intent = new Intent(MoreActivity.this, LoginActivity.class);
                intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(intent);
            });
        }
    }
}