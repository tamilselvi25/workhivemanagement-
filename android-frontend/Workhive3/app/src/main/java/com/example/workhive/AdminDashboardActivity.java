package com.example.workhive;

import android.content.Intent;
import android.content.res.ColorStateList;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

public class AdminDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_user_management);

        // Highlight Home Tab
        highlightHomeTab();

        // Edit buttons in the user list
        View.OnClickListener editClickListener = v -> {
            Intent intent = new Intent(AdminDashboardActivity.this, AdminEditEmployeeActivity.class);
            startActivity(intent);
        };

        View edit1 = findViewById(R.id.tvEdit1);
        if(edit1 != null) edit1.setOnClickListener(editClickListener);
        
        View edit2 = findViewById(R.id.tvEdit2);
        if(edit2 != null) edit2.setOnClickListener(editClickListener);
        
        View edit3 = findViewById(R.id.tvEdit3);
        if(edit3 != null) edit3.setOnClickListener(editClickListener);

        // Delete buttons in the user list
        View delete1 = findViewById(R.id.tvDelete1);
        if(delete1 != null) {
            delete1.setOnClickListener(v -> {
                findViewById(R.id.userCard1).setVisibility(View.GONE);
                Toast.makeText(AdminDashboardActivity.this, "User Deleted", Toast.LENGTH_SHORT).show();
            });
        }

        View delete2 = findViewById(R.id.tvDelete2);
        if(delete2 != null) {
            delete2.setOnClickListener(v -> {
                findViewById(R.id.userCard2).setVisibility(View.GONE);
                Toast.makeText(AdminDashboardActivity.this, "User Deleted", Toast.LENGTH_SHORT).show();
            });
        }

        View delete3 = findViewById(R.id.tvDelete3);
        if(delete3 != null) {
            delete3.setOnClickListener(v -> {
                findViewById(R.id.userCard3).setVisibility(View.GONE);
                Toast.makeText(AdminDashboardActivity.this, "User Deleted", Toast.LENGTH_SHORT).show();
            });
        }

        // Bottom Navigation
        setupBottomNavigation();
    }

    private void highlightHomeTab() {
        ImageView ivNavHome = findViewById(R.id.ivNavHome);
        TextView tvNavHome = findViewById(R.id.tvNavHome);
        
        if (ivNavHome != null) {
            ivNavHome.setImageTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.nav_icon_selected)));
        }
        if (tvNavHome != null) {
            tvNavHome.setTextColor(ContextCompat.getColor(this, R.color.nav_icon_selected));
        }
    }

    private void setupBottomNavigation() {
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> { /* Already on Home */ });
        }

        View navAddPerson = findViewById(R.id.nav_add_employee);
        if (navAddPerson != null) {
            navAddPerson.setOnClickListener(v -> {
                // Navigate to AdminCreateAccountActivity
                Intent intent = new Intent(AdminDashboardActivity.this, AdminCreateAccountActivity.class);
                startActivity(intent);
            });
        }

        View navMore = findViewById(R.id.nav_more);
        if (navMore != null) {
            navMore.setOnClickListener(v -> {
                Intent intent = new Intent(AdminDashboardActivity.this, AdminMoreActivity.class);
                startActivity(intent);
            });
        }
    }
}