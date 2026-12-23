package com.example.workhive;

import android.app.DatePickerDialog;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import java.util.Calendar;

public class HrCreateEmployeeActivity extends AppCompatActivity {

    private EditText etDateOfBirth, etDateOfJoining;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_hr_create_employee);

        TextView tvTitle = findViewById(R.id.tvTitle);
        if(tvTitle != null) {
            tvTitle.setText("Create Employee Account");
        }

        etDateOfBirth = findViewById(R.id.etDateOfBirth);
        etDateOfJoining = findViewById(R.id.etDateOfJoining);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        if(etDateOfBirth != null) {
            etDateOfBirth.setOnClickListener(v -> showDatePickerDialog(etDateOfBirth));
        }
        if(etDateOfJoining != null) {
            etDateOfJoining.setOnClickListener(v -> showDatePickerDialog(etDateOfJoining));
        }
    }

    private void showDatePickerDialog(EditText editText) {
        Calendar calendar = Calendar.getInstance();
        int year = calendar.get(Calendar.YEAR);
        int month = calendar.get(Calendar.MONTH);
        int day = calendar.get(Calendar.DAY_OF_MONTH);

        DatePickerDialog datePickerDialog = new DatePickerDialog(this, (view, year1, month1, dayOfMonth) -> {
            String selectedDate = year1 + "-" + (month1 + 1) + "-" + dayOfMonth;
            editText.setText(selectedDate);
        }, year, month, day);
        datePickerDialog.show();
    }
}