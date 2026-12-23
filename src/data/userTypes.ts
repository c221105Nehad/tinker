// What the API sends about a signed-in visitor's own data. Shared by the server and the browser.
export type ProgressEntry = {
  guideId: string;
  step: number;
  updatedAt: string;
};
