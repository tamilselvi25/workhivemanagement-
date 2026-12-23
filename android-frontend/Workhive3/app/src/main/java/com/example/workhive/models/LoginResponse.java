package com.example.workhive.models;

import com.google.gson.annotations.SerializedName;

public class LoginResponse {
    @SerializedName("access")
    private String access;

    @SerializedName("refresh")
    private String refresh;

    @SerializedName("role")
    private String role;

    @SerializedName("id")
    private int id;

    @SerializedName("full_name")
    private String fullName;

    @SerializedName("email")
    private String email;

    public String getAccess() {
        return access;
    }

    public void setAccess(String access) {
        this.access = access;
    }

    public String getRefresh() {
        return refresh;
    }

    public void setRefresh(String refresh) {
        this.refresh = refresh;
    }

    public String getRole() {
        return role;
    }

    public int getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }
}
