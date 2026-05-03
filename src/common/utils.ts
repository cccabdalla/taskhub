import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import sgMail from '@sendgrid/mail';
/**
 * Writes an array of objects to an Excel (.xlsx) file.
 * @param data Array of objects to write
 * @param sheetName Name of the sheet
 * @param fileName Name of the Excel file (without extension)
 */
export const writeDataToExcelFile = <T extends Record<string, any>>(
  data: T[],
  sheetName: string,
  fileName: string = 'logs'
): void => {
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(data);

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const filePath = path.join(process.cwd(), `${fileName}.xlsx`);

  XLSX.writeFile(workbook, filePath);

  console.log(`Excel file written to: ${filePath}`);
}

export const generateTicketTable = (tickets: any[]): string => {
  let table = `
  <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; font-family: Arial, sans-serif; width: 100%;">
      <thead style="background-color: #f4f5f7; text-align: left;">
        <tr>
          <th>Key</th>
          <th>Summary</th>
          <th>Assignee</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
  `;

  tickets.forEach(ticket => {
    const initials = ticket.assignee
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase();

    table += `
      <tr>
        <td><a href="${ticket.link || '#'}">${ticket.key}</a></td>
        <td>${ticket.summary}</td>
        <td>
          <span style="display: inline-block; background-color: #0052cc; color: white; border-radius: 50%; width: 24px; height: 24px; text-align: center; line-height: 24px; font-weight: bold;">${initials}</span>
          <span style="margin-left: 8px;">${ticket.assignee}</span>
        </td>
        <td>
          <span style="background-color: #b6e6a2; color: #1c5b2e; padding: 4px 8px; border-radius: 4px; font-weight: bold;">${ticket.status}</span>
        </td>
      </tr>
    `;
  });

  table += `
      </tbody>
    </table>
  `;

  return table;
}

export const sendEmail = async (to: string, subject: string, htmlContent: string) => {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

  const msg = {
    to,
    from: process.env.SENDGRID_FROM_EMAIL!,
    subject,
    html: htmlContent,
  };

  await sgMail.send(msg);
}

/**
 * Checks if the given path is a valid directory.
 * @param {string} pathStr
 * @returns {boolean}
 */
export const isDir = (pathStr: string) => {
  try {
    return fs.existsSync(pathStr) && fs.lstatSync(pathStr).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Checks whether the given directory is an SVN repository.
 * @param {string} dirPath - The path to check.
 * @returns {boolean} - True if it's an SVN repo, false otherwise.
 */
export const isSvnRepo = (dirPath: string) => {
  try {
    const svnPath = path.join(dirPath, '.svn');
    return fs.existsSync(svnPath) && fs.lstatSync(svnPath).isDirectory();
  } catch (err) {
    return false;
  }
}

/**
 * Removes a file or directory at the given path.
 * @param {string} targetPath - The path to remove.
 */
export const removeDir = (targetPath: string) => {
  try {
    if (fs.lstatSync(targetPath).isDirectory()) {
      fs.rmdirSync(targetPath, { recursive: true });
    } else {
      fs.unlinkSync(targetPath);
    }
    return true;
  } catch (err) {
    console.error(`Error removing ${targetPath}:`, err);
    return false;
  }
}

/**
 * Creates a directory at the given path if it doesn't already exist.
 * @param {string} dirPath - The path of the directory to create.
 */
export const createDir = (dirPath: string) => {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
    return true;
  } catch (err) {
    console.error(`Error creating directory ${dirPath}:`, err);
    return false;
  }
}

export const writeToFile = (filePath: string, data: string) => {
  try {
    fs.writeFileSync(filePath, data);
    console.log(`Data written to file: ${filePath}`);
    return true;
  } catch (err) {
    console.error(`Error writing to file ${filePath}:`, err);
    return false;
  }
}
