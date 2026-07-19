function login(){


    let email =
    document.getElementById("email").value;
    
    let password =
    document.getElementById("password").value;
    
    // Get stored signup data
    let storedEmail =
    localStorage.getItem("userEmail");
    
    let storedPassword =
    localStorage.getItem("userPassword");
    
    // Validation
    if(
        email === storedEmail &&
        password === storedPassword
    ){
    
        alert("Login Successful");
    
        window.location.href =
        "dashboard.html";
    }
    
    else{
    
        alert("Invalid Email or Password");
    }
    
    
    }
    