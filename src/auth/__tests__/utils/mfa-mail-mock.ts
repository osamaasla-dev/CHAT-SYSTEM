export const createMfaMailMock = () => {
  let lastMfaCode: string | null = null;
  const mailServiceMock = {
    sendMfaCodeEmail: jest
      .fn()
      .mockImplementation(({ code }: { code: string }) => {
        lastMfaCode = code;
      }),
  };

  return {
    mailServiceMock,
    getLastMfaCode: () => lastMfaCode,
    resetLastMfaCode: () => {
      lastMfaCode = null;
    },
  };
};
