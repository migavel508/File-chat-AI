"""from flask import Flask, request, jsonify
from flask_cors import CORS
import pdfplumber
from PyPDF2 import PdfReader
from docx import Document
import requests
from bs4 import BeautifulSoup
from pptx import Presentation
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import google.generativeai as genai
import os
import plotly.express as px
import plotly.graph_objects as go
import numpy as np
from scipy import stats

# Configure Google Gemini AI API
genai.configure(api_key='AIzaSyCIv5C7yiM9m3Oop_09ZIYX7nkY27_pIA0')  # Replace with your actual API key

# Initialize Flask App
app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for React.js frontend

# Summarize and explain function using Gemini AI
def summarize_and_explain(content):
    prompt = f"Summarize the following content: {content}"
    response = genai.GenerativeModel(model_name="gemini-1.5-flash").generate_content(prompt)
    return response.text

# Route to extract and summarize text from PDF
@app.route('/extract-pdf', methods=['POST'])
def extract_pdf():
    file = request.files['file']
    with pdfplumber.open(file) as pdf:
        text = ""
        for page in pdf.pages:
            text += page.extract_text() + "\n"
    summary = summarize_and_explain(text)
    return jsonify({
        "summary": summary.replace("*", " ").replace("#", " "),
        "full_text": text  # Add the full text to the response
    })



@app.route('/ask-question', methods=['POST'])
def ask_question():
    data = request.json
    selected_text = data.get('selectedText')
    question = data.get('question')

    # Create a prompt for the AI model
    
    prompt = f"Explain the concept: {question} and provide relevant websites."
    # Generate an answer using Gemini AI
    response = genai.GenerativeModel(model_name="gemini-1.5-flash").generate_content(prompt)
    answer = response.text  # Extract the answer from the response

    return jsonify({"answer": answer.replace("*"," ")})



def visualize_data(data):
    # Detecting data types
    numerical_cols = data.select_dtypes(include=[np.number]).columns.tolist()
    date_cols = data.select_dtypes(include=[np.datetime64]).columns.tolist()
    categorical_cols = data.select_dtypes(include=['object']).columns.tolist()

    # Summary: Print detected columns by type
    print(f"Numerical Columns: {numerical_cols}")
    print(f"Date Columns: {date_cols}")
    print(f"Categorical Columns: {categorical_cols}")

    ### Visualization 1: Line Graph for Trends Over Time (if Date column exists)
    if len(date_cols) > 0 and len(numerical_cols) > 0:
        for date_col in date_cols:
            # Sorting by date to ensure proper time series plotting
            data = data.sort_values(by=date_col)
            
            # Aggregating data by date (sum of numerical column for each day)
            time_series_data = data.groupby(date_col)[numerical_cols[0]].sum().reset_index()

            # Calculate a 7-day moving average to capture smooth trends and detect patterns
            time_series_data['Moving Avg'] = time_series_data[numerical_cols[0]].rolling(window=7, min_periods=1).mean()

            # Plotting the actual values and the moving average
            fig = px.line(time_series_data, x=date_col, y=numerical_cols[0], title=f"Trends of {numerical_cols[0]} Over Time", 
                          labels={numerical_cols[0]: 'Value', date_col: 'Date'})
            
            # Adding moving average trace for better trend visibility
            fig.add_trace(go.Scatter(x=time_series_data[date_col], y=time_series_data['Moving Avg'],
                                     mode='lines', name='7-Day Moving Average', line=dict(dash='dash')))
            
            # Show interactive line graph
            fig.show()
    else:
        print("No date or numerical data for Line Graph.")

    ### Visualization 2: Pie Chart for Categorical Data Distribution (if categorical columns exist)
    if len(categorical_cols) > 0 and len(numerical_cols) > 0:
        # Assuming the first categorical and numerical columns are used
        fig = px.pie(data, names=categorical_cols[0], values=numerical_cols[0], title=f"Distribution of {categorical_cols[0]}")
        fig.show()
    else:
        print("No categorical or numerical data for Pie Chart.")

    ### Visualization 3: Advanced Visualization (Bubble Chart to show relationships between three variables)
    if len(numerical_cols) > 2:
        fig = px.scatter(data, x=numerical_cols[0], y=numerical_cols[1], size=numerical_cols[2],
                         color=categorical_cols[0] if len(categorical_cols) > 0 else numerical_cols[1],
                         title=f"Bubble Chart: {numerical_cols[0]} vs {numerical_cols[1]} with {numerical_cols[2]} as size")
        fig.show()
    else:
        print("Not enough numerical data for Bubble Chart.")
    
    ### Detecting Outliers (Z-Score Method) for the first numerical column
    if len(numerical_cols) > 0:
        z_scores = stats.zscore(data[numerical_cols[0]].dropna())
        outliers = data.loc[(z_scores > 3) | (z_scores < -3)]

        if not outliers.empty:
            print("\nOutliers Detected:")
            print(outliers)
        else:
            print("No significant outliers detected.")
    
    print("Analysis and visualizations complete.")




# Route to extract and summarize text from Word
@app.route('/extract-word', methods=['POST'])
def extract_word():
    file = request.files['file']
    doc = Document(file)
    text = "\n".join([para.text for para in doc.paragraphs])
    summary = summarize_and_explain(text)
    return jsonify({
        "summary": summary.replace("*", " ").replace("#", " "),
        "full_text": text
    })

# Route to extract text from Web URL
@app.route('/extract-web', methods=['POST'])
def extract_web():
    url = request.json['url']
    response = requests.get(url)
    soup = BeautifulSoup(response.text, 'html.parser')
    text = "".join([p.get_text() + "\n" for p in soup.find_all('p')])
    summary = summarize_and_explain(text)
    return jsonify({"summary": summary})

# Route to extract and summarize text from PPT
@app.route('/extract-ppt', methods=['POST'])
def extract_ppt():
    file = request.files['file']
    prs = Presentation(file)
    transcript = ""
    for slide_number, slide in enumerate(prs.slides):
        transcript += f"Slide {slide_number + 1}:\n"
        for shape in slide.shapes:
            if hasattr(shape, "text"):
                transcript += shape.text + "\n"
    summary = summarize_and_explain(transcript)
    return jsonify({"summary": summary})




def load_and_clean_data(file_path):
    # Load Excel file
    data = pd.read_excel(file_path)

    # Handle missing values: forward and backward fill
    data = data.fillna(method='ffill').fillna(method='bfill')

    # Remove duplicates
    data = data.drop_duplicates()

    # Try to standardize any date columns
    for col in data.columns:
        if pd.api.types.is_string_dtype(data[col]):
            try:
                data[col] = pd.to_datetime(data[col], errors='coerce')
            except:
                continue

    return data
# Visualization function using Seaborn for advanced charts
def visualize_data(data):
    # Detecting data types
    numerical_cols = data.select_dtypes(include=[np.number]).columns.tolist()
    date_cols = data.select_dtypes(include=[np.datetime64]).columns.tolist()
    categorical_cols = data.select_dtypes(include=['object']).columns.tolist()

    # Summary: Print detected columns by type
    print(f"Numerical Columns: {numerical_cols}")
    print(f"Date Columns: {date_cols}")
    print(f"Categorical Columns: {categorical_cols}")

    ### Visualization 1: Line Graph for Trends Over Time (if Date column exists)
    if len(date_cols) > 0 and len(numerical_cols) > 0:
        for date_col in date_cols:
            # Sorting by date to ensure proper time series plotting
            data = data.sort_values(by=date_col)
            
            # Aggregating data by date (sum of numerical column for each day)
            time_series_data = data.groupby(date_col)[numerical_cols[0]].sum().reset_index()

            # Calculate a 7-day moving average to capture smooth trends and detect patterns
            time_series_data['Moving Avg'] = time_series_data[numerical_cols[0]].rolling(window=7, min_periods=1).mean()

            # Plotting the actual values and the moving average
            fig = px.line(time_series_data, x=date_col, y=numerical_cols[0], title=f"Trends of {numerical_cols[0]} Over Time", 
                          labels={numerical_cols[0]: 'Value', date_col: 'Date'})
            
            # Adding moving average trace for better trend visibility
            fig.add_trace(go.Scatter(x=time_series_data[date_col], y=time_series_data['Moving Avg'],
                                     mode='lines', name='7-Day Moving Average', line=dict(dash='dash')))
            
            # Show interactive line graph
            fig.show()
    else:
        print("No date or numerical data for Line Graph.")

    ### Visualization 2: Pie Chart for Categorical Data Distribution (if categorical columns exist)
    if len(categorical_cols) > 0 and len(numerical_cols) > 0:
        # Assuming the first categorical and numerical columns are used
        fig = px.pie(data, names=categorical_cols[0], values=numerical_cols[0], title=f"Distribution of {categorical_cols[0]}")
        fig.show()
    else:
        print("No categorical or numerical data for Pie Chart.")

    ### Visualization 3: Advanced Visualization (Bubble Chart to show relationships between three variables)
    if len(numerical_cols) > 2:
        fig = px.scatter(data, x=numerical_cols[0], y=numerical_cols[1], size=numerical_cols[2],
                         color=categorical_cols[0] if len(categorical_cols) > 0 else numerical_cols[1],
                         title=f"Bubble Chart: {numerical_cols[0]} vs {numerical_cols[1]} with {numerical_cols[2]} as size")
        fig.show()
    else:
        print("Not enough numerical data for Bubble Chart.")
    
    ### Detecting Outliers (Z-Score Method) for the first numerical column
    if len(numerical_cols) > 0:
        z_scores = stats.zscore(data[numerical_cols[0]].dropna())
        outliers = data.loc[(z_scores > 3) | (z_scores < -3)]

        if not outliers.empty:
            print("\nOutliers Detected:")
            print(outliers)
        else:
            print("No significant outliers detected.")
    
    print("Analysis and visualizations complete.")










@app.route('/extract-data', methods=['POST'])
def extract_data():
    file = request.files['file']  # Handling file upload
    
    # Process the file based on its extension
    if file.filename.endswith('.csv'):
        data = pd.read_csv(file)
    elif file.filename.endswith('.xlsx') or file.filename.endswith('.xls'):
        data = pd.read_excel(file, engine='openpyxl')
    else:
        return jsonify({"error": "Unsupported file format. Please provide a CSV or Excel file."})



    
    # Convert the data to a suitable format for React
    json_data = data.to_dict(orient='records')  # Convert DataFrame to list of dictionaries
    
    # Generate a summary using Gemini AI
    data_summary = summarize_and_explain(data.to_string(index=False))
    
    # Call visualization function (visualizes in the backend for debugging, could be removed if not needed)
    visualize_data(data)
    
    return jsonify({
        "summary": data_summary,
        "data": json_data
    })


# Run the app
if __name__ == '__main__':
    app.run(debug=True)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pdfplumber
from docx import Document
import requests
from bs4 import BeautifulSoup
from pptx import Presentation
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import google.generativeai as genai
import os
import plotly.express as px
import plotly.graph_objects as go
import numpy as np
from scipy import stats

# Configure Google Gemini AI API
genai.configure(api_key='AIzaSyCIv5C7yiM9m3Oop_09ZIYX7nkY27_pIA0')  # Replace with your actual API key

# Initialize Flask App
app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for React.js frontend

# Summarize and explain function using Gemini AI
def summarize_and_explain(content):
    prompt = f"Summarize the following content: {content}"
    response = genai.GenerativeModel(model_name="gemini-1.5-flash").generate_content(prompt)
    return response.text

# Route to extract and summarize text from PDF
@app.route('/extract-pdf', methods=['POST'])
def extract_pdf():
    file = request.files['file']
    with pdfplumber.open(file) as pdf:
        text = ""
        for page in pdf.pages:
            text += page.extract_text() + "\n"
    summary = summarize_and_explain(text)
    return jsonify({
        "summary": summary.replace("*", " ").replace("#", " "),
        "full_text": text  # Add the full text to the response
    })



@app.route('/ask-question', methods=['POST'])
def ask_question():
    data = request.json
    selected_text = data.get('selectedText')
    question = data.get('question')

    # Create a prompt for the AI model
    
    prompt = f"Explain the concept: {question} and provide relevant websites."
    # Generate an answer using Gemini AI
    response = genai.GenerativeModel(model_name="gemini-1.5-flash").generate_content(prompt)
    answer = response.text  # Extract the answer from the response

    return jsonify({"answer": answer.replace("*"," ")})





# Function to handle large file chunk processing
def read_large_excel(file, chunksize=10000):
    # Load Excel file using openpyxl engine (or adjust for your file format)
    xls = pd.ExcelFile(file, engine='openpyxl')
    
    all_data = []  # List to hold chunks of data
    for sheet_name in xls.sheet_names:
        # Read the sheet in smaller chunks by specifying rows to skip and the number of rows to read
        skiprows = 0
        while True:
            chunk = pd.read_excel(file, sheet_name=sheet_name, engine='openpyxl', skiprows=skiprows, nrows=chunksize)
            if chunk.empty:
                break  # Exit loop when no more data is available
            all_data.append(chunk)
            skiprows += chunksize  # Move to the next chunk of rows

    return pd.concat(all_data, ignore_index=True)

# Visualization function using Plotly
def visualize_data(data):
    numerical_cols = data.select_dtypes(include=[np.number]).columns.tolist()
    date_cols = data.select_dtypes(include=[np.datetime64]).columns.tolist()
    categorical_cols = data.select_dtypes(include=['object']).columns.tolist()

    # Visualization 1: Line Graph for Trends Over Time
    if len(date_cols) > 0 and len(numerical_cols) > 0:
        for date_col in date_cols:
            data = data.sort_values(by=date_col)
            time_series_data = data.groupby(date_col)[numerical_cols[0]].sum().reset_index()
            time_series_data['Moving Avg'] = time_series_data[numerical_cols[0]].rolling(window=7, min_periods=1).mean()
            fig = px.line(time_series_data, x=date_col, y=numerical_cols[0],
                          title=f"Trends of {numerical_cols[0]} Over Time",
                          labels={numerical_cols[0]: 'Value', date_col: 'Date'})
            fig.add_trace(go.Scatter(x=time_series_data[date_col], y=time_series_data['Moving Avg'],
                                     mode='lines', name='7-Day Moving Average', line=dict(dash='dash')))
            fig.show()
    else:
        print("No date or numerical data for Line Graph.")

    # Visualization 2: Pie Chart for Categorical Data Distribution
    if len(categorical_cols) > 0 and len(numerical_cols) > 0:
        fig = px.pie(data, names=categorical_cols[0], values=numerical_cols[0],
                     title=f"Distribution of {categorical_cols[0]}")
        fig.show()

    # Visualization 3: Bubble Chart for Relationships between Variables
    if len(numerical_cols) > 2:
        fig = px.scatter(data, x=numerical_cols[0], y=numerical_cols[1], size=numerical_cols[2],
                         color=categorical_cols[0] if len(categorical_cols) > 0 else numerical_cols[1],
                         title=f"Bubble Chart: {numerical_cols[0]} vs {numerical_cols[1]} with {numerical_cols[2]} as size")
        fig.show()

    # Outlier Detection (Z-Score Method)
    if len(numerical_cols) > 0:
        z_scores = stats.zscore(data[numerical_cols[0]].dropna())
        outliers = data.loc[(z_scores > 3) | (z_scores < -3)]
        if not outliers.empty:
            print("Outliers Detected:")
            print(outliers)
        else:
            print("No significant outliers detected.")

    print("Analysis and visualizations complete.")


# Route to extract and summarize text from Word
@app.route('/extract-word', methods=['POST'])
def extract_word():
    file = request.files['file']
    doc = Document(file)
    text = "\n".join([para.text for para in doc.paragraphs])
    summary = summarize_and_explain(text)
    return jsonify({
        "summary": summary.replace("*", " ").replace("#", " "),
        "full_text": text
    })

# Route to extract text from Web URL
@app.route('/extract-web', methods=['POST'])
def extract_web():
    url = request.json['url']
    response = requests.get(url)
    soup = BeautifulSoup(response.text, 'html.parser')
    text = "".join([p.get_text() + "\n" for p in soup.find_all('p')])
    summary = summarize_and_explain(text)
    return jsonify({"summary": summary.replace("*"," ")})

# Route to extract and summarize text from PPT


# Function to suggest templates and styles
def suggest_templates(slide_content):
    # Analyzing content for tone (e.g., corporate, educational, creative)
    if "sales" in slide_content.lower() or "business" in slide_content.lower():
        template_type = "Corporate Template"
        styles = ["Minimalist, Dark Mode", "Professional, Blue Theme"]
    elif "lesson" in slide_content.lower() or "student" in slide_content.lower():
        template_type = "Educational Template"
        styles = ["Chalkboard Style", "Bright, Fun Colors"]
    elif "art" in slide_content.lower() or "creative" in slide_content.lower():
        template_type = "Creative Template"
        styles = ["Bold, Vibrant Colors", "Artistic, Freeform Layout"]
    else:
        template_type = "General Template"
        styles = ["Simple and Clean", "Geometric Patterns"]

    return {"template_type": template_type, "styles": styles}

# Route to extract and analyze PPT content
@app.route('/extract-ppt', methods=['POST'])
def extract_ppt():
    file = request.files['file']
    prs = Presentation(file)
    transcript = ""
    for slide_number, slide in enumerate(prs.slides):
        transcript += f"Slide {slide_number + 1}:\n"
        for shape in slide.shapes:
            if hasattr(shape, "text"):
                transcript += shape.text + "\n"
    
    summary = summarize_and_explain(transcript).replace("*"," ") 
    
    # Suggest templates and styles based on the content
    template_suggestions = suggest_templates(transcript)
    
    return jsonify({
        "summary": summary,
        "template_suggestions": template_suggestions
    })





# Route to process large Excel files efficiently
@app.route('/extract-data', methods=['POST'])
def extract_data():
    file = request.files['file']
    
    # Check for large Excel or CSV files and handle with chunk processing
    if file.filename.endswith('.csv'):
        chunks = pd.read_csv(file, chunksize=10000)
        data = pd.concat(chunks, ignore_index=True)
    elif file.filename.endswith('.xlsx') or file.filename.endswith('.xls'):
        data = read_large_excel(file)
    else:
        return jsonify({"error": "Unsupported file format. Please provide a CSV or Excel file."})
    
    # Clean and prepare data
    data.fillna(method='ffill', inplace=True)
    data.drop_duplicates(inplace=True)

    # Convert the data to a suitable format for React
    json_data = data.to_dict(orient='records')

    # Generate a summary using Gemini AI
    data_summary = summarize_and_explain(data.head(100).to_string(index=False))  # Summarize only the first 100 rows

    # Call visualization function (backend visualization)
    visualize_data(data)
    
    return jsonify({
        "summary": data_summary,
        "data": json_data
    })

# Run the app
if __name__ == '__main__':
    app.run(debug=True)
