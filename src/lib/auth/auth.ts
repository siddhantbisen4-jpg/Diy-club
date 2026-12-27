import { supabase } from "../supabase";

// Student registration using email and password
export async function signUpStudent(data: {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  college: string;
  branch: string;
  academicYear: string;
  domain?: string;
}) {
  const { data: result, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      emailRedirectTo: `${window.location.origin}/`,
      data: {
        full_name: data.fullName,
        phone: data.phone,
        college: data.college,
        branch: data.branch,
        academic_year: data.academicYear,
        domain: data.domain || null,
      },
    },
  });

  if (error) throw error;

  return result;
}

// Student login using email and password
export async function signInStudent(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return data;
}

// Student login using Google
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/`,
    },
  });

  if (error) throw error;

  return data;
}

// Student logout
export async function signOutStudent() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}

// Get currently logged-in student
export async function getCurrentStudent() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) throw error;

  return user;
}
