import pandas as pd

def main():
    # Load the dataset (tab-separated)
    df = pd.read_csv('data/SKIN.csv', sep='\t')

    # Drop rows with missing values in key columns
    df = df.dropna(subset=['age_approx', 'sex', 'diagnosis'])

    # Define age groups
    bins = [0, 20, 40, 60, 80, 100]
    labels = ['0-19', '20-39', '40-59', '60-79', '80+']
    df['age_group'] = pd.cut(df['age_approx'], bins=bins, labels=labels, right=False)

    # Group by age_group, sex, diagnosis and count
    grouped = df.groupby(['age_group', 'sex', 'diagnosis']).size().reset_index(name='count')

    # Pivot to create a table for the report
    pivot = grouped.pivot_table(index=['age_group', 'sex'], columns='diagnosis', values='count', fill_value=0)

    # Generate the report
    print("Skin Cancer Dataset Analysis Report")
    print("===================================")
    print("\nDistribution of Diagnoses by Age Group and Gender:")
    print(pivot)

    # Optional: Save to CSV
    pivot.to_csv('diagnosis_distribution_report.csv')
    print("\nReport saved to 'diagnosis_distribution_report.csv'")

if __name__ == "__main__":
    main()
