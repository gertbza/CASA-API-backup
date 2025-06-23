# Hybrid application

Copyright reserved, 2021 by SmartMob

View and use of all files/resources in this repository is subject to the terms and conditions as contained in the "Consultancy Services Agreement" and "Confidentiality and Non-Disclosure Agreement".

## Overview

This is an **Ionic/Angular** web application with **Capacitor** for Android and IOS deployment. It supports different environments for development and deployment.

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (Latest LTS recommended)
- **npm** (Comes with Node.js)
- **Ionic CLI** (Install using `npm install -g @ionic/cli`)
- **Angular CLI** (Install using `npm install -g @angular/cli`)

## Installation

To install the necessary dependencies, run the following command:

```sh
npm install
```

This will install all required Node.js packages listed in `package.json`, ensuring the project has the necessary modules to run and build properly.

## Deployment

Deployment is done automatically on the **develop** and **master** branch when new code is pushed to them GitHub actions runs procedures for deployment.

## Running the Application

### Start the App

The app provides multiple start scripts for different environments in Angular's serve environment. Running "start" in any mode will recompile automatically on file save.

| Command                 | Description                                                                                                                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run start`         | Starts the application using Angular's serve with default settings. This uses the **Azure test APIs/DB** for API calls but disables the service worker, with production mode set to false. |
| `npm run start:local`   | Starts the application using **local APIs**. The service worker is disabled, and production mode is set to false.                                                                          |
| `npm run start:staging` | Uses **Azure test APIs/DB** for testing. The service worker is enabled, and production mode is set to true.                                                                                |
| `npm run start:prod`    | Runs the application in **production mode** with optimized settings. The service worker is enabled, and production mode is set to true.                                                    |

### Building the App

To compile the application for deployment, use the build commands below. The output directory for build is `/www`

| Command                 | Description                                                                                                                                                          |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`         | Builds the application with default settings. This uses the **Azure test APIs/DB** for API calls but disables the service worker, with production mode set to false. |
| `npm run build:local`   | Builds the app using **local API configurations**. The service worker is disabled, and production mode is set to false.                                              |
| `npm run build:staging` | Compiles the app with **staging/test APIs and DB**. The service worker is enabled, and production mode is set to true.                                               |
| `npm run build:prod`    | Generates an optimized **production build**. The service worker is enabled, and production mode is set to true.                                                      |

### Running the PWA Mode

To run the app as a **Progressive Web App (PWA)**:

```sh
npm run build:staging   # Build the app ready to be hosted by http-server. :staging is recommended as this enables the service worker
npm run pwa
```

This serves the app using **http-server** on port `8101` with no caching. Running the app in PWA mode allows for additional testing of **push notifications**, **service workers**, and **installation prompts**. This mode enables developers to check offline capabilities, background sync, and other PWA features before deploying the app to production.

### Testing Push Notifications in Web

To properly test push notifications, the **service worker** must be active and correctly configured. Follow these steps to test push notifications:

1. Built with `npm run build:staging` or set the service worker `serviceWorker: false` to `true` in the environment you want to test.
2. Run the app in PWA mode using:
    ```sh
    npm run pwa
    ```
3. Open the app in a supported browser (e.g., Chrome, Edge, or Firefox) and check the **Browser Dev tools** to verify service worker registration.
4. Use push notifications test API endpoints. Might have to register device before successfully sending a notification.

## Building the App for Capacitor

To prepare the app for Android and iOS. This presumes that Android and iOS has already been added to the project (check for Android and iOS folders). If not then got to capacitor get started section.

1. Build the project (**build:cap:staging** is recommended for Staging/Dev and **build:cap:prod** for Production):
    ```sh
    npm run build:cap:staging
    ```
2. Sync the web assets with Capacitor to Android and iOS:
    ```sh
    npx cap sync
    ```

### Building the App for Android

To build and run the app on an Android device:

3. Open the Android project in Android Studio:
    ```sh
    npx cap open android
    ```
4. Build and run the app using Android Studio.

## Building the App for iOS

To build and run the app on an iOS device:

3. Open the Xcode project:
    ```sh
    npx cap open ios
    ```
4. Build and run the app using Xcode.

## Publishing an app to the Android store

When publishing an application always remember to update the version otherwise the store will reject the upload.
Go to [android\app\build.gradle](android\app\build.gradle) and update:

- `versionCode`: This must always increment in integers and in order. You can always check on the google play console to see the current version
- `versionName`: This should match the app version in **globalService.ts**

## Checking libraries and permissions (This needs to be checked with Capacitor updates and new environment installs)

The App has a few Capacitor libraries that are needed for certain functionality. For them to work they sometime required extra work.
When compiling a new update check that these libraries are functioning. It's still a good idea to test most aspects of the app but the ones below are the most likely to break on updates.

- [Push notifications](https://capacitorjs.com/docs/apis/push-notifications) - Can be checked by the test buttons in settings
- [Camera](https://capacitorjs.com/docs/apis/camera) - Test in profile page and attendance bar code scanner
- [File access](https://capacitorjs.com/docs/apis/filesystem) - Test with file upload and download on events config page
- [Location (not used at the moment)](https://capacitorjs.com/docs/apis/geolocation)

When updating Capacitor they normally provide a list of change that need to be done.

- [Example instructions](https://capacitorjs.com/docs/updating/7-0)

## Push Notifications

### Apple

Push notification for iOS devices that download the native app version through the app store use Google's firebase (FCM). This mean only one end point is needed for Apple and Android apps. Apple need some extra configuration.

##### Generate your APNs Auth Key in Apple Developer

1. Sign in at https://developer.apple.com/account and go to Certificates, Identifiers & Profiles.
2. In the left sidebar select Keys, then click the “+” button to create a new key.
3. Give it a name (e.g. “MyApp APNs Key”), check Apple Push Notification service (APNs) (Sandbox & Production), and click Continue, then Register.
4. Click Download to grab the single AuthKey\_<KEYID>.p8 file—you can only download it once.
5. Copy down the Key ID shown on that page
6. Get your Team ID (found https://developer.apple.com/account near the bottom under "Membership details".).
7. Got to https://console.firebase.google.com/ and select the right project.
8. Click the settings icon for the iOS app attached to this project.
9. Click the tab "Cloud Messaging" and find the "Apple app configuration" section
10. Under "APNs Authentication Key" add the Auth Key downloaded in 4. and enter the Key ID and the Team ID, then save.
