package com.example.workhive;

import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;
import android.widget.ToggleButton;

import androidx.appcompat.app.AppCompatActivity;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

public class AddReminderActivity extends AppCompatActivity {

    private EditText etStartDate, etEndDate, etStartTime, etEndTime;
    private ToggleButton toggleMon, toggleTue, toggleWed, toggleThu, toggleFri, toggleSat, toggleSun;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_reminder);

        // Initialize Views
        etStartDate = findViewById(R.id.etStartDate);
        etEndDate = findViewById(R.id.etEndDate);
        etStartTime = findViewById(R.id.etStartTime);
        etEndTime = findViewById(R.id.etEndTime);

        toggleMon = findViewById(R.id.toggleMon);
        toggleTue = findViewById(R.id.toggleTue);
        toggleWed = findViewById(R.id.toggleWed);
        toggleThu = findViewById(R.id.toggleThu);
        toggleFri = findViewById(R.id.toggleFri);
        toggleSat = findViewById(R.id.toggleSat);
        toggleSun = findViewById(R.id.toggleSun);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        // Set Click Listeners for Date and Time Pickers
        etStartDate.setOnClickListener(v -> showDatePicker(etStartDate));
        etEndDate.setOnClickListener(v -> showDatePicker(etEndDate));
        etStartTime.setOnClickListener(v -> showTimePicker(etStartTime));
        etEndTime.setOnClickListener(v -> showTimePicker(etEndTime));

        // Create Reminder Button
        View btnCreateReminder = findViewById(R.id.btnCreateReminder);
        if (btnCreateReminder != null) {
            btnCreateReminder.setOnClickListener(v -> {
                // Collect selected days
                List<String> selectedDays = new ArrayList<>();
                if (toggleMon.isChecked()) selectedDays.add("Mon");
                if (toggleTue.isChecked()) selectedDays.add("Tue");
                if (toggleWed.isChecked()) selectedDays.add("Wed");
                if (toggleThu.isChecked()) selectedDays.add("Thu");
                if (toggleFri.isChecked()) selectedDays.add("Fri");
                if (toggleSat.isChecked()) selectedDays.add("Sat");
                if (toggleSun.isChecked()) selectedDays.add("Sun");

                String message = "Reminder Created for: " + selectedDays.toString();
                Toast.makeText(AddReminderActivity.this, message, Toast.LENGTH_SHORT).show();
                finish();
            });
        }
    }

    private void showDatePicker(EditText editText) {
        final Calendar calendar = Calendar.getInstance();
        int year = calendar.get(Calendar.YEAR);
        int month = calendar.get(Calendar.MONTH);
        int day = calendar.get(Calendar.DAY_OF_MONTH);

        DatePickerDialog datePickerDialog = new DatePickerDialog(this,
                (view, year1, month1, dayOfMonth) -> {
                    String date = String.format(Locale.getDefault(), "%02d/%02d/%d", dayOfMonth, month1 + 1, year1);
                    editText.setText(date);
                }, year, month, day);
        datePickerDialog.show();
    }

    private void showTimePicker(EditText editText) {
        final Calendar calendar = Calendar.getInstance();
        int hour = calendar.get(Calendar.HOUR_OF_DAY);
        int minute = calendar.get(Calendar.MINUTE);

        TimePickerDialog timePickerDialog = new TimePickerDialog(this,
                (view, hourOfDay, minute1) -> {
                    String time = String.format(Locale.getDefault(), "%02d:%02d", hourOfDay, minute1);
                    editText.setText(time);
                }, hour, minute, true); // true for 24-hour format
        timePickerDialog.show();
    }
}