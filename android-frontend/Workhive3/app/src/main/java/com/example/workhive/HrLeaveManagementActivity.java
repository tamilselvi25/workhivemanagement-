package com.example.workhive;

import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.constraintlayout.widget.ConstraintLayout;

import java.util.ArrayList;
import java.util.List;

public class HrLeaveManagementActivity extends AppCompatActivity implements View.OnClickListener {

    private Button btnAll, btnPending, btnApproved, btnRejected;
    private ConstraintLayout leaveRequestItem1, leaveRequestItem2, leaveRequestItem3;
    private List<Button> filterButtons;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hr_leave_management);

        // Initialize Buttons
        btnAll = findViewById(R.id.btnAll);
        btnPending = findViewById(R.id.btnPending);
        btnApproved = findViewById(R.id.btnApproved);
        btnRejected = findViewById(R.id.btnRejected);

        // Initialize Leave Request Items
        leaveRequestItem1 = findViewById(R.id.leaveRequestItem1);
        leaveRequestItem2 = findViewById(R.id.leaveRequestItem2);
        leaveRequestItem3 = findViewById(R.id.leaveRequestItem3);

        // Group filter buttons
        filterButtons = new ArrayList<>();
        filterButtons.add(btnAll);
        filterButtons.add(btnPending);
        filterButtons.add(btnApproved);
        filterButtons.add(btnRejected);

        // Set Click Listeners
        for (Button btn : filterButtons) {
            if (btn != null) {
                btn.setOnClickListener(this);
            }
        }

        // Initial State
        selectFilter(btnAll);

        // Other buttons
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        Button btnApprove1 = findViewById(R.id.btnApprove1);
        if(btnApprove1 != null) {
            btnApprove1.setOnClickListener(v -> Toast.makeText(this, "Approved", Toast.LENGTH_SHORT).show());
        }

        Button btnReject1 = findViewById(R.id.btnReject1);
        if(btnReject1 != null) {
            btnReject1.setOnClickListener(v -> Toast.makeText(this, "Rejected", Toast.LENGTH_SHORT).show());
        }

        Button btnApprove3 = findViewById(R.id.btnApprove3);
        if(btnApprove3 != null) {
            btnApprove3.setOnClickListener(v -> Toast.makeText(this, "Approved", Toast.LENGTH_SHORT).show());
        }

        Button btnReject3 = findViewById(R.id.btnReject3);
        if(btnReject3 != null) {
            btnReject3.setOnClickListener(v -> Toast.makeText(this, "Rejected", Toast.LENGTH_SHORT).show());
        }
    }

    @Override
    public void onClick(View v) {
        if (v instanceof Button) {
            selectFilter((Button) v);
        }
    }

    private void selectFilter(Button selectedButton) {
        // Reset all buttons to default style
        for (Button btn : filterButtons) {
            if (btn != null) {
                btn.setBackgroundResource(android.R.color.transparent);
                btn.setTextColor(getResources().getColor(R.color.text_secondary));
            }
        }

        // Set selected button style
        if (selectedButton != null) {
            selectedButton.setBackgroundResource(R.drawable.bg_button_yellow);
            selectedButton.setTextColor(getResources().getColor(android.R.color.white));
        }

        // Filter logic
        if (leaveRequestItem1 != null && leaveRequestItem2 != null && leaveRequestItem3 != null) {
            leaveRequestItem1.setVisibility(View.GONE);
            leaveRequestItem2.setVisibility(View.GONE);
            leaveRequestItem3.setVisibility(View.GONE);

            if (selectedButton == btnAll) {
                leaveRequestItem1.setVisibility(View.VISIBLE);
                leaveRequestItem2.setVisibility(View.VISIBLE);
                leaveRequestItem3.setVisibility(View.VISIBLE);
            } else if (selectedButton == btnPending) {
                leaveRequestItem1.setVisibility(View.VISIBLE);
                leaveRequestItem3.setVisibility(View.VISIBLE); // Assuming item 3 is also pending
            } else if (selectedButton == btnApproved) {
                leaveRequestItem2.setVisibility(View.VISIBLE);
            } else if (selectedButton == btnRejected) {
                // No rejected items in the current static layout
            }
        }
    }
}