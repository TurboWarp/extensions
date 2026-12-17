(function (Scratch) {

  if (!Scratch.extensions.unsandboxed) {
    throw new Error('ReosAuth extension must be run unsandboxed.');
  }

  class ReosAuth {
    constructor() {
      this.currentUser = '';
      this.authToken = '';
      this.authStatus = 'IDLE';
      this.clientId = 'client_d5587d84';
      this.clientSecret = 'sec_10c935961724bc06c95d3715';
      this.frontendUrl = 'https://reostech.web.app';
      this.backendUrl = 'https://server-skby.onrender.com';
      this.redirectUri = 'https://reostech.github.io/ReosAuthForPenguinMod/';
      this.scope = 'profile';
      this._messageHandler = null;
    }

    getInfo() {
      return {
        id: 'reosAuth',
        name: 'Reos Auth',
        color1: '#0A84FF',
        color2: '#0056B3',
        blocks: [
          {
            opcode: 'authenticateUser',
            blockType: Scratch.BlockType.COMMAND,
            text: 'authenticate with Reos Auth'
          },
          {
            opcode: 'isUserAuthenticated',
            blockType: Scratch.BlockType.BOOLEAN,
            text: 'is user authenticated?'
          },
          {
            opcode: 'getUsername',
            blockType: Scratch.BlockType.REPORTER,
            text: 'Reos Auth username'
          },
          {
            opcode: 'getAuthStatus',
            blockType: Scratch.BlockType.REPORTER,
            text: 'Reos Auth status'
          },
          {
            opcode: 'logout',
            blockType: Scratch.BlockType.COMMAND,
            text: 'logout from Reos Auth'
          }
        ]
      };
    }

    authenticateUser() {
      const self = this;
      self.authStatus = 'AUTHENTICATING';

      const authUrl = self.backendUrl + '/oauth/authorize' +
        '?client_id=' + encodeURIComponent(self.clientId) +
        '&redirect_uri=' + encodeURIComponent(self.redirectUri) +
        '&response_type=code' +
        '&scope=' + encodeURIComponent(self.scope);

      try {
        if (self._messageHandler) {
          window.removeEventListener('message', self._messageHandler);
          self._messageHandler = null;
        }

        const popup = window.open(authUrl, 'ReosAuthWindow', 'width=480,height=640');

        if (!popup) {
          self.authStatus = 'POPUP_BLOCKED';
          return;
        }

        self._messageHandler = function (event) {
          if (event.data && event.data.type === 'REOS_AUTH_GITHUB_CALLBACK') {
            window.removeEventListener('message', self._messageHandler);
            self._messageHandler = null;

            if (event.data.username) {
              self.currentUser = String(event.data.username);
              self.authToken = event.data.token || '';
              self.authStatus = 'VERIFIED';
            } else if (event.data.code) {
              self.exchangeCode(event.data.code);
            } else if (event.data.status === 'BLOCKED') {
              self.authStatus = 'BLOCKED_BY_THREAT_AI';
            } else {
              self.authStatus = 'NO_CODE_RECEIVED';
            }
          }
        };

        window.addEventntListener('message', self._messageHandler);
      } catch (err) {
        self.authStatus = 'LAUNCH_FAILED';
      }
    }

    exchangeCode(code) {
      const self = this;
      self.authStatus = 'EXCHANGING_TOKEN';

      const tokenUrl = self.backendUrl + '/oauth/token';

      const formBody = new URLSearchParams();
      formBody.append('grant_type', 'authorization_code');
      formBody.append('code', code);
      formBody.append('client_id', self.clientId);
      formBody.append('client_secret', self.clientSecret);
      formBody.append('redirect_uri', self.redirectUri);

      fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formBody.toString()
      })
        .then(function (res) {
          return res.text().then(function (text) {
            let data = {};
            try { data = JSON.parse(text); } catch (e) {}

            if (!res.ok) {
              const detail = data.error_description || data.error || data.message || text || ('HTTP_' + res.status);
              throw new Error(res.status + ': ' + detail);
            }
            return data;
          });
        })
        .then(function (data) {
          const token = data.access_token || data.token || '';
          const username = data.username || (data.user && data.user.username) || data.name;

          if (username) {
            self.currentUser = String(username);
            self.authToken = token;
            self.authStatus = 'VERIFIED';
            return;
          }

          if (token) {
            self.authToken = token;
            self.fetchUserProfile(token);
          } else {
            self.authStatus = 'NO_TOKEN_IN_RESPONSE';
          }
        })
        .catch(function (err) {
          self.authStatus = 'TOKEN_ERROR_' + err.message;
        });
    }

    fetchUserProfile(token) {
      const self = this;
      self.authStatus = 'FETCHING_USER';

      fetch(self.backendUrl + '/oauth/userinfo', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer ' + token
        }
      })
        .then(function (res) {
          return res.text().then(function (text) {
            let profile = {};
            try { profile = JSON.parse(text); } catch (e) {}

            if (!res.ok) {
              const detail = profile.error_description || profile.error || profile.message || text || ('HTTP_' + res.status);
              throw new Error(res.status + ': ' + detail);
            }
            return profile;
          });
        })
        .then(function (profile) {
          const username = profile.username || profile.preferred_username || profile.name || (profile.user && profile.user.username);
          if (username) {
            self.currentUser = String(username);
            self.authStatus = 'VERIFIED';
          } else {
            self.authStatus = 'USERNAME_MISSING_IN_PROFILE';
          }
        })
        .catch(function (err) {
          self.authStatus = 'PROFILE_ERROR_' + err.message;
        });
    }

    isUserAuthenticated() {
      return this.authStatus === 'VERIFIED';
    }

    getUsername() {
      return String(this.currentUser || '');
    }

    getAuthStatus() {
      return String(this.authStatus || 'IDLE');
    }

    logout() {
      this.currentUser = '';
      this.authToken = '';
      this.authStatus = 'IDLE';
    }
  }

  Scratch.extensions.register(new ReosAuth());
})(Scratch);
