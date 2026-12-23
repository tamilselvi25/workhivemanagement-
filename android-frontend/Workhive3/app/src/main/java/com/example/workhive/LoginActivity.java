package com.example.workhive;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class LoginActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_login);
        
        // Setup Spinner
        Spinner spinner = findViewById(R.id.spinnerRole);
        String[] roles = {"Select Role to Continue", "Director", "Admin", "Manager", "Employee", "HR"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, R.layout.spinner_item_dark, roles);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinner.setAdapter(adapter);

        EditText etEmail = findViewById(R.id.etEmail);
        EditText etPassword = findViewById(R.id.etPassword);

        // Setup Login Button
        // Setup Login Button
        Button btnLogin = findViewById(R.id.btnLogin);
        btnLogin.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                // Determine logic based on whether we are using the backend or offline demo
                // Ideally, we ignore the spinner for the API call and trust the backend's response
                // But let's keep the spinner validation if the user wants it, or just use email/pass
                
                String email = etEmail.getText().toString().trim();
                String password = etPassword.getText().toString().trim();

                if (email.isEmpty() || password.isEmpty()) {
                    Toast.makeText(LoginActivity.this, "Please enter email and password", Toast.LENGTH_SHORT).show();
                    return;
                }

                loginUser(email, password);
            }
        });
    }

    private void loginUser(String email, String password) {
        com.example.workhive.network.ApiService apiService = com.example.workhive.network.ApiClient.getApiService();
        com.example.workhive.models.LoginRequest request = new com.example.workhive.models.LoginRequest(email, password);

        retrofit2.Call<com.example.workhive.models.LoginResponse> call = apiService.login(request);
        call.enqueue(new retrofit2.Callback<com.example.workhive.models.LoginResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.workhive.models.LoginResponse> call, retrofit2.Response<com.example.workhive.models.LoginResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    com.example.workhive.models.LoginResponse loginResponse = response.body();
                    String role = loginResponse.getRole();
                    String token = loginResponse.getAccess();
                    
                    // TODO: Save token to SharedPreferences

                    Toast.makeText(LoginActivity.this, "Login Successful: " + role, Toast.LENGTH_SHORT).show();
                    navigateBasedOnRole(role);
                } else {
                    Toast.makeText(LoginActivity.this, "Login Failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.workhive.models.LoginResponse> call, Throwable t) {
                Toast.makeText(LoginActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void navigateBasedOnRole(String role) {
        Intent intent;
        switch (role) {
            case "ADMIN":
                intent = new Intent(LoginActivity.this, AdminDashboardActivity.class);
                break;
            case "HR":
                intent = new Intent(LoginActivity.this, HrDashboardActivity.class);
                break;
            case "MANAGER":
                intent = new Intent(LoginActivity.this, ManagerDashboardActivity.class);
                break;
            case "EMPLOYEE":
                intent = new Intent(LoginActivity.this, EmployeeDashboardActivity.class);
                break;
            case "DIRECTOR":
                // Assuming Director dashboard matches functionality or exists
                 intent = new Intent(LoginActivity.this, DashboardActivity.class); 
                break;
            default:
                intent = new Intent(LoginActivity.this, DashboardActivity.class);
                break;
        }
        startActivity(intent);
        finish();
    }
}