// This service is for the cordova-plugin-geolocation plugin
function getLocation(timeoutMS = 50000) {
  return new Promise((resolve, reject) => {
    // Trigger plugin if available
    if (typeof (cordova) !== 'undefined') {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve(position.coords)
        },
        (error) => {
          reject(error.message)
        },
        {
          enableHighAccuracy: false,
          timeout: timeoutMS,
        },
      )
    }
    else {
      // Default location
      setTimeout(() => {
        resolve({
          latitude: 51.05228,
          longitude: -113.83774,
        })
      }, 2000)
    }
  })
}

function requestPermission() {
  return new Promise((resolve) => {
    getLocation(200) // Really short since we only want to trigger the approval anyway
      .then(() => {
        resolve(true)
      })
      .catch((error) => {
        if (error === 'Illegal Access')
          resolve(false)
        else
          resolve(true) // Likely an issue getting the location, not actually approving access
      })
  })
}

// IMPORTANT!!! - Only use this to check if location is still allowed. If you check if location is not allowed, it will trigger a permission request
function checkPermission() {
  return new Promise((resolve) => {
    getLocation(200) // Really short since we only want to check the approval anyway
      .then(() => {
        resolve(true)
      })
      .catch((error) => {
        // A timeout means we have access
        if (error === 'Timeout expired')
          resolve(true)
        else
          resolve(false)
      })
  })
}

export default {
  getLocation,
  requestPermission,
  checkPermission,
}
