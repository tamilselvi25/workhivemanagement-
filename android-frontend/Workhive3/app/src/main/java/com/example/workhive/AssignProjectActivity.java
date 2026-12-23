package com.example.workhive;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.constraintlayout.widget.ConstraintLayout;

public class AssignProjectActivity extends AppCompatActivity {

    private View selectedTeam;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_assign_project);

        ConstraintLayout cardTeamA = findViewById(R.id.cardTeamA);
        ConstraintLayout cardTeamB = findViewById(R.id.cardTeamB);
        ConstraintLayout cardTeamC = findViewById(R.id.cardTeamC);

        // Set initial selection
        selectTeam(cardTeamA);

        cardTeamA.setOnClickListener(v -> selectTeam(cardTeamA));
        cardTeamB.setOnClickListener(v -> selectTeam(cardTeamB));
        cardTeamC.setOnClickListener(v -> selectTeam(cardTeamC));

        findViewById(R.id.btnAssign).setOnClickListener(v -> {
            Toast.makeText(this, "Project Assigned", Toast.LENGTH_SHORT).show();
            finish();
        });
    }

    private void selectTeam(View team) {
        if (selectedTeam != null) {
            setTeamState(selectedTeam, false);
        }
        selectedTeam = team;
        setTeamState(selectedTeam, true);
    }

    private void setTeamState(View teamCard, boolean isSelected) {
        if (isSelected) {
            teamCard.setBackgroundResource(R.drawable.bg_card_selected_blue_border);
            setAllTextViewsColor(teamCard, Color.WHITE, Color.parseColor("#B3FFFFFF"));
        } else {
            teamCard.setBackgroundResource(R.drawable.bg_card_outline_grey);
            setAllTextViewsColor(teamCard, getResources().getColor(R.color.text_primary), getResources().getColor(R.color.text_secondary));
        }
    }

    private void setAllTextViewsColor(View parent, int primaryColor, int secondaryColor) {
        if (parent instanceof ConstraintLayout) {
            ConstraintLayout layout = (ConstraintLayout) parent;
            for (int i = 0; i < layout.getChildCount(); i++) {
                View child = layout.getChildAt(i);
                if (child instanceof TextView) {
                    TextView textView = (TextView) child;
                     if (textView.getId() == R.id.tvTeamName || textView.getId() == R.id.tvTeamSize || textView.getId() == R.id.tvManagedBy || textView.getId() == R.id.tvProject) {
                        textView.setTextColor(primaryColor);
                    } else {
                        textView.setTextColor(secondaryColor);
                    }
                }
            }
        }
    }
}