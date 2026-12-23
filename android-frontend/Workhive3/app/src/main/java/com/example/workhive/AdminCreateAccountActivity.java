package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;

import androidx.appcompat.app.AppCompatActivity;

public class AdminCreateAccountActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_admin_create_account);

        View.OnClickListener createAccountListener = v -> {
            // Navigate to AdminEditEmployeeActivity as requested
            Intent intent = new Intent(AdminCreateAccountActivity.this, AdminEditEmployeeActivity.class);
            startActivity(intent);
        };

        Button btnCreateManager = findViewById(R.id.btnCreateManager);
        if(btnCreateManager != null) btnCreateManager.setOnClickListener(createAccountListener);

        Button btnCreateHr = findViewById(R.id.btnCreateHr);
        if(btnCreateHr != null) btnCreateHr.setOnClickListener(createAccountListener);

        Button btnCreateEmployee = findViewById(R.id.btnCreateEmployee);
        if(btnCreateEmployee != null) btnCreateEmployee.setOnClickListener(createAccountListener);

        Button btnCreateAdmin = findViewById(R.id.btnCreateAdmin);
        if(btnCreateAdmin != null) btnCreateAdmin.setOnClickListener(createAccountListener);
        
        // Bottom Navigation
        View navHome = findViewById(R.id.nav_home);
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(AdminCreateAccountActivity.this, AdminDashboardActivity.class);
                startActivity(intent);
            });
        }
        
        View navMore = findViewById(R.id.nav_more);
        if (navMore != null) {
            navMore.setOnClickListener(v -> {
                Intent intent = new Intent(AdminCreateAccountActivity.this, AdminMoreActivity.class);
                startActivity(intent);
            });
        }
    }
}