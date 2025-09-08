# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)



EC2 + MySQL Setup Notes (May 2025)
----------------------------------

We're now using a real MySQL database hosted on an EC2 instance.
No more localStorage for user/video/comment data – everything's in the cloud.


1. SSH INTO EC2
---------------

Windows (via PuTTY):
- Host: ec2-user@3.26.156.175
- Port: 22
- Load the RDSKeyPair.ppk file in SSH > Auth section
- Click "Open" to connect

macOS / Linux terminal:
- Make sure your PEM key has the right permissions:
  chmod 400 RDSKeyPair.pem
- Connect via SSH:
  ssh -i "RDSKeyPair.pem" ec2-user@3.26.156.175


2. ACCESSING MYSQL
------------------

Once you're inside the EC2 instance, run:

- mysql -u root -p
  (Then enter the password: YourNewStrongPassword1!)

OR use the app user login (for backend apps):

- mysql -u appuser -p
  (Password: YourSecurePassword123!)


3. MYSQL COMMANDS TO CHECK TABLES
---------------------------------

USE skills_dev_db;
SHOW TABLES;
DESCRIBE users;
SELECT * FROM users;


4. EXISTING TABLES
------------------

- users
- videos
- comments
- certificates
- categories



## OTP Email Setup using SendGrid Guide (May 2025)
----------------------------------

This guide helps you set up email-based OTP functionality using SendGrid. The system sends OTPs to user emails for secure verification in the Skills Development platform.


1. CREATE A SENDGRID ACCOUNT
----------------------------

- Visit https://sendgrid.com and sign up for a free account. 
- Verify your email address and access the dashboard after logging in.


2. GENERATE AN API KEY
----------------------

- In the dashboard, go to 'Settings' and then 'API Keys'.
- Click 'Create API Key' and name it (e.g. OTP Email Key).
- Select 'Full Access' or at least 'Mail Send' permission
- Copy the API key and store it securely as you won't be able to see this again.


3. VERIFY SENDER EMAIL
----------------------

- Go to 'Settings' and then 'Sender Authentication'.
- Under 'Single Sender Verification', click 'Create New Sender'.
- Enter your name and a valid email (e.g. support@yourdomain.com)
- Check your inbox and verify the email.


4. CONFIGURE ENVIRONMENT VARIABLES
----------------------------------

In the backend project folder, edit the already existing .env file with the correct API key and sender email info:

SENDGRID_API_KEY=your_generated_api_key
SENDER_EMAIL=your_verified_sender@example.com


This .env file must be located in the root of the backend/ directory:
/backend/.env

Once you have replaced the values with your actual SendGrid credentials, restart the backend server to apply the changes.


5. TEST OTP FUNCTIONALITY
-------------------------

Start the backend server (node Server.js). 

You can test by registering a new user using the register page or by using the reset password page (login > forgot password?). If you are able to successfully register a user or reset a password for an existing user and are receiving OTP codes via email then this is working as intended.
