// The port MouseHole serves its web interface, API and health endpoint on
// (upstream's default, MOUSEHOLE_PORT).
export const uiPort = 5010

// The id of the host the web interface is bound on.
export const uiHostId = 'ui'

// Where MouseHole keeps its state, including the MAM cookie in plain text
// (upstream's default, MOUSEHOLE_STATE_DIR_PATH).
export const stateDir = '/var/lib/mousehole'

// MouseHole always accepts its health check and the package's own API calls
// on these, from inside the service.
export const loopbackHosts = ['localhost', '127.0.0.1', '[::1]']
