export interface GitHubUser {
  login: string
  name?: string
  avatar_url: string
  email?: string
}

export interface GitHubAuthState {
  token: string
  user: GitHubUser
}
